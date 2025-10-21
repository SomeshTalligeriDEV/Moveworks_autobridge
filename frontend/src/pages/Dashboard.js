import React, { useState } from 'react';
import ApiInputForm from '@/components/ApiInputForm';
import YamlEditor from '@/components/YamlEditor';
import TestResults from '@/components/TestResults';
import DemoDeployer from '@/components/DemoDeployer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Activity, Zap, Target } from 'lucide-react';

const Dashboard = () => {
  const [parsedSchema, setParsedSchema] = useState(null);
  const [yamlContent, setYamlContent] = useState('');
  const [connectorId, setConnectorId] = useState('');
  const [testResults, setTestResults] = useState(null);
  const [activeStep, setActiveStep] = useState(0);

  const handleSchemaAnalyzed = (schema) => {
    setParsedSchema(schema);
    setActiveStep(1);
  };

  const handleYamlGenerated = (yaml, id) => {
    setYamlContent(yaml);
    setConnectorId(id);
    setActiveStep(2);
  };

  const handleTestCompleted = (results) => {
    setTestResults(results);
    setActiveStep(3);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="border-b border-slate-700 backdrop-blur-sm bg-slate-900/50 sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                  AutoBridge AI
                </h1>
                <p className="text-xs text-slate-400">API to Connector Bridge for Moveworks</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/30 rounded-full">
                <Activity className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-medium text-emerald-400">Active</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        {/* Hero Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-slate-800/50 border-slate-700 backdrop-blur-sm card-hover">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-400 mb-1">Integration Time</p>
                  <p className="text-3xl font-bold text-white">&lt;5 min</p>
                  <p className="text-xs text-emerald-400 mt-1">90% faster</p>
                </div>
                <div className="w-12 h-12 bg-indigo-500/20 rounded-lg flex items-center justify-center">
                  <Target className="w-6 h-6 text-indigo-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700 backdrop-blur-sm card-hover">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-400 mb-1">Error Reduction</p>
                  <p className="text-3xl font-bold text-white">85%</p>
                  <p className="text-xs text-purple-400 mt-1">AI-powered</p>
                </div>
                <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center">
                  <Zap className="w-6 h-6 text-purple-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-slate-800/50 border-slate-700 backdrop-blur-sm card-hover">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-400 mb-1">Success Rate</p>
                  <p className="text-3xl font-bold text-white">95%</p>
                  <p className="text-xs text-pink-400 mt-1">Validated</p>
                </div>
                <div className="w-12 h-12 bg-pink-500/20 rounded-lg flex items-center justify-center">
                  <Activity className="w-6 h-6 text-pink-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Workflow */}
        <Card className="bg-slate-800/50 border-slate-700 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-xl text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              Connector Workflow
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="input" value={getTabValue(activeStep)} className="w-full">
              <TabsList className="grid w-full grid-cols-4 bg-slate-900/50">
                <TabsTrigger 
                  value="input" 
                  data-testid="tab-input"
                  className="data-[state=active]:bg-indigo-500/20 data-[state=active]:text-indigo-400"
                >
                  1. Input API
                </TabsTrigger>
                <TabsTrigger 
                  value="generate" 
                  data-testid="tab-generate"
                  disabled={!parsedSchema}
                  className="data-[state=active]:bg-purple-500/20 data-[state=active]:text-purple-400"
                >
                  2. Generate YAML
                </TabsTrigger>
                <TabsTrigger 
                  value="test" 
                  data-testid="tab-test"
                  disabled={!yamlContent}
                  className="data-[state=active]:bg-pink-500/20 data-[state=active]:text-pink-400"
                >
                  3. Test
                </TabsTrigger>
                <TabsTrigger 
                  value="deploy" 
                  data-testid="tab-deploy"
                  disabled={!testResults}
                  className="data-[state=active]:bg-emerald-500/20 data-[state=active]:text-emerald-400"
                >
                  4. Deploy
                </TabsTrigger>
              </TabsList>

              <TabsContent value="input" className="mt-6">
                <ApiInputForm 
                  onSchemaAnalyzed={handleSchemaAnalyzed}
                  onYamlGenerated={handleYamlGenerated}
                />
              </TabsContent>

              <TabsContent value="generate" className="mt-6">
                {parsedSchema && (
                  <YamlEditor
                    parsedSchema={parsedSchema}
                    onYamlGenerated={handleYamlGenerated}
                    yamlContent={yamlContent}
                    setYamlContent={setYamlContent}
                  />
                )}
              </TabsContent>

              <TabsContent value="test" className="mt-6">
                {yamlContent && (
                  <TestResults
                    yamlContent={yamlContent}
                    onTestCompleted={handleTestCompleted}
                    testResults={testResults}
                  />
                )}
              </TabsContent>

              <TabsContent value="deploy" className="mt-6">
                {yamlContent && (
                  <DemoDeployer yamlContent={yamlContent} />
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-700 mt-12 py-6">
        <div className="container mx-auto px-6">
          <p className="text-center text-sm text-slate-400">
            AutoBridge AI - Moveworks Hackathon 2025 | Built with AI-powered intelligence
          </p>
        </div>
      </footer>
    </div>
  );
};

function getTabValue(step) {
  const tabs = ['input', 'generate', 'test', 'deploy'];
  return tabs[step] || 'input';
}

export default Dashboard;
