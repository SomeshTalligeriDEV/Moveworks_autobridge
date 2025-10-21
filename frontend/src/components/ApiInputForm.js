import React, { useState } from 'react';
import { useAnalyzeApi, useGenerateYaml } from '@/hooks/useApiCall';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { Loader2, FileJson, Database, Link2, Sparkles, Upload, X, Info } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { validateInput } from '@/utils/validation';
import { storage } from '@/utils/storage';
import { motion } from 'framer-motion';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const ApiInputForm = ({ onSchemaAnalyzed, onYamlGenerated }) => {
  const [inputType, setInputType] = useState('url');
  const [formData, setFormData] = useState({
    name: '',
    apiUrl: '',
    openapiJson: '',
    dbSchema: ''
  });
  const [validationError, setValidationError] = useState('');
  const [uploadedFile, setUploadedFile] = useState(null);

  // React Query mutations - handles loading/error states
  const analyzeApi = useAnalyzeApi({
    onSuccess: (data) => {
      onSchemaAnalyzed(data);
      // Auto-generate YAML - seamless UX
      generateYaml.mutate({ parsed_schema: data });
    }
  });

  const generateYaml = useGenerateYaml({
    onSuccess: (data) => {
      onYamlGenerated(data.yaml_content, data.connector_id);
      // Track metrics for dynamic KPIs
      storage.saveMetrics({
        action: 'generate',
        success: true,
        duration: Date.now() - startTime
      });
    }
  });

  const [startTime, setStartTime] = useState(Date.now());

  // File upload with dropzone - pro UX
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { 'application/json': ['.json'] },
    maxFiles: 1,
    onDrop: (acceptedFiles) => {
      const file = acceptedFiles[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          setFormData({ ...formData, openapiJson: e.target.result });
          setUploadedFile(file);
          toast.success('File uploaded!');
        };
        reader.readAsText(file);
      }
    }
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStartTime(Date.now());
    setValidationError('');

    // Validate input before sending
    let requestData = { name: formData.name || 'API Connector' };

    if (inputType === 'url') {
      const validation = validateInput('url', formData.apiUrl);
      if (!validation.valid) {
        setValidationError(validation.error);
        return;
      }
      requestData.api_url = formData.apiUrl;
    } else if (inputType === 'openapi') {
      try {
        const parsed = JSON.parse(formData.openapiJson);
        const validation = validateInput('openapi', formData.openapiJson);
        if (!validation.valid) {
          setValidationError(validation.error);
          return;
        }
        requestData.openapi_json = parsed;
      } catch (err) {
        setValidationError('Invalid JSON - check syntax!');
        return;
      }
    } else if (inputType === 'db') {
      const validation = validateInput('db', formData.dbSchema);
      if (!validation.valid) {
        setValidationError(validation.error);
        return;
      }
      requestData.db_schema = formData.dbSchema;
    }

    // Fire off the API call
    analyzeApi.mutate(requestData);
  };

  // Sample data loader - keeps it real
  const loadSampleData = () => {
    if (inputType === 'openapi') {
      const sampleOpenAPI = {
        openapi: '3.0.0',
        info: { title: 'HR API', version: '1.0.0', description: 'Legacy HR system' },
        servers: [{ url: 'http://localhost:5001' }],
        paths: {
          '/db/employees': {
            get: {
              summary: 'Get all employees',
              tags: ['Employees'],
              responses: {
                '200': {
                  description: 'Success',
                  content: {
                    'application/json': {
                      schema: {
                        type: 'object',
                        properties: {
                          data: { type: 'array', items: { type: 'object' } }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          '/db/employees/{id}': {
            get: {
              summary: 'Get employee by ID',
              parameters: [
                { name: 'id', in: 'path', required: true, schema: { type: 'string' } }
              ],
              responses: { '200': { description: 'Success' } }
            }
          }
        },
        components: {
          securitySchemes: {
            bearerAuth: { type: 'http', scheme: 'bearer' }
          }
        }
      };
      setFormData({ ...formData, name: 'HR Legacy API', openapiJson: JSON.stringify(sampleOpenAPI, null, 2) });
      toast.success('Sample OpenAPI loaded');
    } else if (inputType === 'db') {
      const sampleSchema = `-- Legacy HR Database\nCREATE TABLE employees (\n  id VARCHAR(50) PRIMARY KEY,\n  name VARCHAR(100),\n  email VARCHAR(100),\n  department VARCHAR(50),\n  manager VARCHAR(100),\n  status VARCHAR(20)\n);\n\nCREATE TABLE departments (\n  id VARCHAR(50) PRIMARY KEY,\n  name VARCHAR(100),\n  manager VARCHAR(100),\n  employee_count INT\n);`;
      setFormData({ ...formData, name: 'Legacy HR Database', dbSchema: sampleSchema });
      toast.success('Sample DB schema loaded');
    } else {
      setFormData({ ...formData, name: 'Mock HR API', apiUrl: 'http://localhost:5001/db' });
      toast.success('Sample API URL loaded');
    }
  };

  const isLoading = analyzeApi.isPending || generateYaml.isPending;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Card className="bg-slate-900/50 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            Input API Source
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <Info className="w-4 h-4 text-slate-500" />
                </TooltipTrigger>
                <TooltipContent>
                  <p className="text-xs">AI will analyze and generate a Moveworks connector</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </CardTitle>
          <CardDescription className="text-slate-400">
            Choose your input method - we'll handle the rest
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Connector Name */}
            <div className="space-y-2">
              <Label htmlFor="name" className="text-slate-300">Connector Name</Label>
              <Input
                id="name"
                data-testid="input-connector-name"
                placeholder="e.g., HR Legacy API"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-500 focus:border-indigo-500 transition-colors"
              />
            </div>

            {/* Input Type Tabs */}
            <Tabs value={inputType} onValueChange={setInputType} className="w-full">
              <TabsList className="grid w-full grid-cols-3 bg-slate-800">
                <TabsTrigger value="url" className="data-[state=active]:bg-indigo-500/20">
                  <Link2 className="w-4 h-4 mr-2" />
                  URL
                </TabsTrigger>
                <TabsTrigger value="openapi" className="data-[state=active]:bg-purple-500/20">
                  <FileJson className="w-4 h-4 mr-2" />
                  OpenAPI
                </TabsTrigger>
                <TabsTrigger value="db" className="data-[state=active]:bg-pink-500/20">
                  <Database className="w-4 h-4 mr-2" />
                  Database
                </TabsTrigger>
              </TabsList>

              <TabsContent value="url" className="mt-4 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="apiUrl" className="text-slate-300">API Base URL</Label>
                  <Input
                    id="apiUrl"
                    data-testid="input-api-url"
                    placeholder="https://api.example.com"
                    value={formData.apiUrl}
                    onChange={(e) => setFormData({ ...formData, apiUrl: e.target.value })}
                    className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-500"
                  />
                </div>
              </TabsContent>

              <TabsContent value="openapi" className="mt-4 space-y-4">
                {/* File upload zone */}
                {!uploadedFile && (
                  <div
                    {...getRootProps()}
                    className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                      isDragActive 
                        ? 'border-indigo-500 bg-indigo-500/10' 
                        : 'border-slate-600 hover:border-slate-500'
                    }`}
                  >
                    <input {...getInputProps()} />
                    <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                    <p className="text-sm text-slate-300 mb-1">
                      {isDragActive ? 'Drop it here!' : 'Drag & drop OpenAPI JSON'}
                    </p>
                    <p className="text-xs text-slate-500">or click to browse</p>
                  </div>
                )}

                {uploadedFile && (
                  <div className="flex items-center gap-2 p-3 bg-slate-800 rounded-lg border border-slate-600">
                    <FileJson className="w-4 h-4 text-purple-400" />
                    <span className="text-sm text-white flex-1">{uploadedFile.name}</span>
                    <button
                      type="button"
                      onClick={() => { setUploadedFile(null); setFormData({ ...formData, openapiJson: '' }); }}
                      className="text-slate-400 hover:text-red-400"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="openapiJson" className="text-slate-300">Or paste OpenAPI JSON</Label>
                  <Textarea
                    id="openapiJson"
                    data-testid="input-openapi-json"
                    placeholder='{ "openapi": "3.0.0", ... }'
                    value={formData.openapiJson}
                    onChange={(e) => setFormData({ ...formData, openapiJson: e.target.value })}
                    className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-500 font-mono text-sm min-h-[200px]"
                  />
                </div>
              </TabsContent>

              <TabsContent value="db" className="mt-4 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="dbSchema" className="text-slate-300">Database Schema (SQL)</Label>
                  <Textarea
                    id="dbSchema"
                    data-testid="input-db-schema"
                    placeholder="CREATE TABLE employees (...)"
                    value={formData.dbSchema}
                    onChange={(e) => setFormData({ ...formData, dbSchema: e.target.value })}
                    className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-500 font-mono text-sm min-h-[200px]"
                  />
                </div>
              </TabsContent>
            </Tabs>

            {/* Validation Error */}
            {validationError && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg"
              >
                <p className="text-sm text-red-400">{validationError}</p>
              </motion.div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={loadSampleData}
                data-testid="btn-load-sample"
                disabled={isLoading}
                className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-800"
              >
                Load Sample
              </Button>
              <Button
                type="submit"
                disabled={isLoading}
                data-testid="btn-analyze-generate"
                className="flex-1 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-medium"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {analyzeApi.isPending ? 'Analyzing...' : 'Generating...'}
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Analyze & Generate
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default ApiInputForm;
