import React, { useState, useEffect, useCallback } from 'react';
import { useGenerateYaml } from '@/hooks/useApiCall';
import { useYamlValidator } from '@/hooks/useYamlValidator';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Loader2, Code2, Download, RefreshCw, AlertCircle, CheckCircle2, Info } from 'lucide-react';
import Editor from '@monaco-editor/react';
import { storage } from '@/utils/storage';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const YamlEditor = ({ parsedSchema, onYamlGenerated, yamlContent, setYamlContent, connectorId }) => {
  const [editorContent, setEditorContent] = useState(yamlContent);
  const [lastSaved, setLastSaved] = useState(null);
  const validation = useYamlValidator(editorContent);

  // Sync with parent state
  useEffect(() => {
    setEditorContent(yamlContent);
  }, [yamlContent]);

  // Auto-save to localStorage - debounced for performance
  useEffect(() => {
    const timer = setTimeout(() => {
      if (editorContent && editorContent !== yamlContent) {
        storage.saveYaml(editorContent);
        setYamlContent(editorContent);
        setLastSaved(new Date());
      }
    }, 1000); // 1s debounce - feels responsive

    return () => clearTimeout(timer);
  }, [editorContent]); // eslint-disable-line react-hooks/exhaustive-deps

  const generateYaml = useGenerateYaml({
    onSuccess: (data) => {
      setEditorContent(data.yaml_content);
      setYamlContent(data.yaml_content);
      onYamlGenerated(data.yaml_content, data.connector_id);
    }
  });

  const handleRegenerate = () => {
    generateYaml.mutate({ parsed_schema: parsedSchema });
  };

  const handleDownload = () => {
    const blob = new Blob([editorContent], { type: 'text/yaml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${parsedSchema?.name || 'connector'}-${connectorId || Date.now()}.yaml`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('YAML downloaded!');
  };

  const handleEditorChange = useCallback((value) => {
    setEditorContent(value || '');
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <Card className="bg-slate-900/50 border-slate-700">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CardTitle className="text-white flex items-center gap-2">
                <Code2 className="w-5 h-5 text-purple-400" />
                YAML Connector
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger>
                      <Info className="w-4 h-4 text-slate-500" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="text-xs">Edit freely - auto-saves to localStorage</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </CardTitle>
            </div>
            <div className="flex items-center gap-2">
              {/* Validation status */}
              {validation.isValid ? (
                <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/30">
                  <CheckCircle2 className="w-3 h-3 mr-1" />
                  Valid
                </Badge>
              ) : (
                <Badge variant="outline" className="bg-red-500/10 text-red-400 border-red-500/30">
                  <AlertCircle className="w-3 h-3 mr-1" />
                  {validation.errors.length} errors
                </Badge>
              )}
              {/* Auto-save indicator */}
              {lastSaved && (
                <span className="text-xs text-slate-500">
                  Saved {lastSaved.toLocaleTimeString()}
                </span>
              )}
            </div>
          </div>
          <CardDescription className="text-slate-400">
            AI-generated connector - edit to customize field mappings
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Validation Messages */}
          {(validation.errors.length > 0 || validation.warnings.length > 0) && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="space-y-2"
            >
              {validation.errors.map((err, idx) => (
                <div key={idx} className="flex items-start gap-2 p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
                  <AlertCircle className="w-4 h-4 text-red-400 mt-0.5" />
                  <p className="text-sm text-red-400">{err}</p>
                </div>
              ))}
              {validation.warnings.map((warn, idx) => (
                <div key={idx} className="flex items-start gap-2 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                  <Info className="w-4 h-4 text-yellow-400 mt-0.5" />
                  <p className="text-sm text-yellow-400">{warn}</p>
                </div>
              ))}
            </motion.div>
          )}

          {/* Monaco Editor */}
          <div className="border border-slate-700 rounded-lg overflow-hidden">
            <Editor
              height="500px"
              defaultLanguage="yaml"
              value={editorContent}
              onChange={handleEditorChange}
              theme="vs-dark"
              options={{
                minimap: { enabled: false },
                fontSize: 13,
                lineNumbers: 'on',
                scrollBeyondLastLine: false,
                automaticLayout: true,
                tabSize: 2,
                wordWrap: 'on',
                formatOnPaste: true,
                formatOnType: true,
                // Quick hack for better UX
                quickSuggestions: true,
                suggestOnTriggerCharacters: true,
              }}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={handleRegenerate}
              disabled={generateYaml.isPending}
              data-testid="btn-regenerate-yaml"
              className="border-slate-600 text-slate-300 hover:bg-slate-800"
            >
              {generateYaml.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4 mr-2" />
              )}
              Regenerate with AI
            </Button>
            <Button
              variant="outline"
              onClick={handleDownload}
              data-testid="btn-download-yaml"
              className="border-slate-600 text-slate-300 hover:bg-slate-800"
            >
              <Download className="w-4 h-4 mr-2" />
              Download
            </Button>
          </div>

          {/* Schema Info - dynamic from parsed data */}
          {parsedSchema && (
            <div className="mt-4 p-4 bg-slate-800/50 rounded-lg border border-slate-700">
              <h4 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
                <Info className="w-4 h-4" />
                Source API Info
              </h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-slate-400">Name:</span>
                  <span className="text-white ml-2">{parsedSchema.name}</span>
                </div>
                <div>
                  <span className="text-slate-400">Base URL:</span>
                  <span className="text-white ml-2 font-mono text-xs">{parsedSchema.base_url}</span>
                </div>
                <div>
                  <span className="text-slate-400">Auth:</span>
                  <Badge variant="outline" className="ml-2">{parsedSchema.auth_type}</Badge>
                </div>
                <div>
                  <span className="text-slate-400">Endpoints:</span>
                  <span className="text-white ml-2 font-bold">{parsedSchema.endpoints?.length || 0}</span>
                </div>
              </div>
            </div>
          )}

          {/* Pro tip */}
          <div className="flex items-start gap-2 p-3 bg-indigo-500/10 border border-indigo-500/30 rounded-lg">
            <Info className="w-4 h-4 text-indigo-400 mt-0.5" />
            <p className="text-xs text-indigo-300">
              <strong>Pro tip:</strong> Map response fields to Moveworks agent format (e.g., response.data.name → agent.enriched_user) for better integration
            </p>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default YamlEditor;
