import React, { useState } from 'react';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { Loader2, FileJson, Database, Link2, Sparkles } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ApiInputForm = ({ onSchemaAnalyzed, onYamlGenerated }) => {
  const [loading, setLoading] = useState(false);
  const [inputType, setInputType] = useState('url');
  const [formData, setFormData] = useState({
    name: '',
    apiUrl: '',
    openapiJson: '',
    dbSchema: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Prepare request based on input type
      let requestData = { name: formData.name || 'API Connector' };

      if (inputType === 'url') {
        requestData.api_url = formData.apiUrl;
      } else if (inputType === 'openapi') {
        try {
          requestData.openapi_json = JSON.parse(formData.openapiJson);
        } catch (err) {
          toast.error('Invalid JSON format');
          setLoading(false);
          return;
        }
      } else if (inputType === 'db') {
        requestData.db_schema = formData.dbSchema;
      }

      // Call analyze endpoint
      const analyzeResponse = await axios.post(`${API}/analyze`, requestData);
      const parsedSchema = analyzeResponse.data;

      toast.success('API analyzed successfully!');
      onSchemaAnalyzed(parsedSchema);

      // Auto-generate YAML
      toast.info('Generating YAML connector...');
      const generateResponse = await axios.post(`${API}/generate-yaml`, {
        parsed_schema: parsedSchema
      });

      const { yaml_content, connector_id } = generateResponse.data;
      toast.success('YAML connector generated!');
      onYamlGenerated(yaml_content, connector_id);

    } catch (error) {
      console.error('Error:', error);
      toast.error(error.response?.data?.detail || 'Failed to analyze API');
    } finally {
      setLoading(false);
    }
  };

  const loadSampleData = () => {
    if (inputType === 'openapi') {
      const sampleOpenAPI = {
        openapi: '3.0.0',
        info: { title: 'HR API', version: '1.0.0' },
        servers: [{ url: 'http://localhost:5001' }],
        paths: {
          '/db/employees': {
            get: {
              summary: 'Get all employees',
              responses: {
                '200': {
                  description: 'Success',
                  content: {
                    'application/json': {
                      schema: {
                        type: 'object',
                        properties: {
                          data: {
                            type: 'array',
                            items: {
                              type: 'object',
                              properties: {
                                id: { type: 'string' },
                                name: { type: 'string' },
                                department: { type: 'string' }
                              }
                            }
                          }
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
              responses: {
                '200': { description: 'Success' }
              }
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
      toast.success('Sample OpenAPI spec loaded');
    } else if (inputType === 'db') {
      const sampleSchema = `CREATE TABLE employees (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100),
  email VARCHAR(100),
  department VARCHAR(50),
  manager VARCHAR(100),
  status VARCHAR(20)
);

CREATE TABLE departments (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100),
  manager VARCHAR(100),
  employee_count INT
);`;
      setFormData({ ...formData, name: 'Legacy HR Database', dbSchema: sampleSchema });
      toast.success('Sample DB schema loaded');
    } else {
      setFormData({ ...formData, name: 'Mock HR API', apiUrl: 'http://localhost:5001/db' });
      toast.success('Sample API URL loaded');
    }
  };

  return (
    <Card className="bg-slate-900/50 border-slate-700">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-indigo-400" />
          Input API Source
        </CardTitle>
        <CardDescription className="text-slate-400">
          Provide your API URL, OpenAPI specification, or database schema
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
              className="bg-slate-800 border-slate-600 text-white placeholder:text-slate-500"
            />
          </div>

          {/* Input Type Tabs */}
          <Tabs value={inputType} onValueChange={setInputType} className="w-full">
            <TabsList className="grid w-full grid-cols-3 bg-slate-800">
              <TabsTrigger value="url" className="data-[state=active]:bg-indigo-500/20">
                <Link2 className="w-4 h-4 mr-2" />
                API URL
              </TabsTrigger>
              <TabsTrigger value="openapi" className="data-[state=active]:bg-purple-500/20">
                <FileJson className="w-4 h-4 mr-2" />
                OpenAPI
              </TabsTrigger>
              <TabsTrigger value="db" className="data-[state=active]:bg-pink-500/20">
                <Database className="w-4 h-4 mr-2" />
                DB Schema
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
              <div className="space-y-2">
                <Label htmlFor="openapiJson" className="text-slate-300">OpenAPI JSON Specification</Label>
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

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={loadSampleData}
              data-testid="btn-load-sample"
              className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-800"
            >
              Load Sample
            </Button>
            <Button
              type="submit"
              disabled={loading}
              data-testid="btn-analyze-generate"
              className="flex-1 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-medium"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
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
  );
};

export default ApiInputForm;
