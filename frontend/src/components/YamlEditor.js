import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Loader2, Code2, Download, RefreshCw } from 'lucide-react';
import Editor from '@monaco-editor/react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const YamlEditor = ({ parsedSchema, onYamlGenerated, yamlContent, setYamlContent }) => {
  const [loading, setLoading] = useState(false);
  const [editorContent, setEditorContent] = useState(yamlContent);

  useEffect(() => {
    setEditorContent(yamlContent);
  }, [yamlContent]);

  const handleRegenerate = async () => {
    setLoading(true);
    try {
      const response = await axios.post(`${API}/generate-yaml`, {
        parsed_schema: parsedSchema
      });
      const { yaml_content, connector_id } = response.data;
      setEditorContent(yaml_content);
      setYamlContent(yaml_content);
      onYamlGenerated(yaml_content, connector_id);
      toast.success('YAML regenerated successfully!');
    } catch (error) {
      toast.error('Failed to regenerate YAML');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([editorContent], { type: 'text/yaml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `connector-${Date.now()}.yaml`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('YAML downloaded');
  };

  const handleEditorChange = (value) => {
    setEditorContent(value);
    setYamlContent(value);
  };

  return (
    <div className="space-y-4">
      <Card className="bg-slate-900/50 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Code2 className="w-5 h-5 text-purple-400" />
            Generated YAML Connector
          </CardTitle>
          <CardDescription className="text-slate-400">
            Review and edit the AI-generated connector configuration
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Editor */}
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
              }}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={handleRegenerate}
              disabled={loading}
              data-testid="btn-regenerate-yaml"
              className="border-slate-600 text-slate-300 hover:bg-slate-800"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <RefreshCw className="w-4 h-4 mr-2" />
              )}
              Regenerate
            </Button>
            <Button
              variant="outline"
              onClick={handleDownload}
              data-testid="btn-download-yaml"
              className="border-slate-600 text-slate-300 hover:bg-slate-800"
            >
              <Download className="w-4 h-4 mr-2" />
              Download YAML
            </Button>
          </div>

          {/* Schema Info */}
          <div className="mt-4 p-4 bg-slate-800/50 rounded-lg border border-slate-700">
            <h4 className="text-sm font-semibold text-slate-300 mb-2">Parsed Schema Info</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-slate-400">Name:</span>
                <span className="text-white ml-2">{parsedSchema?.name}</span>
              </div>
              <div>
                <span className="text-slate-400">Base URL:</span>
                <span className="text-white ml-2">{parsedSchema?.base_url}</span>
              </div>
              <div>
                <span className="text-slate-400">Auth Type:</span>
                <span className="text-white ml-2">{parsedSchema?.auth_type}</span>
              </div>
              <div>
                <span className="text-slate-400">Endpoints:</span>
                <span className="text-white ml-2">{parsedSchema?.endpoints?.length || 0}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default YamlEditor;
