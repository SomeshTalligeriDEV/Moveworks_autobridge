import React, { useState } from 'react';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Loader2, Play, CheckCircle2, XCircle, Clock, AlertCircle } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const TestResults = ({ yamlContent, onTestCompleted, testResults }) => {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(testResults);

  const handleTest = async () => {
    setLoading(true);
    try {
      const response = await axios.post(`${API}/test-connector`, {
        yaml_content: yamlContent,
        use_mock: true
      });

      const data = response.data;
      setResults(data);
      onTestCompleted(data);

      if (data.success) {
        toast.success(`All tests passed! ${data.metrics.passed}/${data.metrics.total_endpoints} endpoints`);
      } else {
        toast.error(`Tests failed: ${data.errors.length} errors found`);
      }
    } catch (error) {
      toast.error('Failed to test connector');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (success) => {
    if (success) {
      return <CheckCircle2 className="w-5 h-5 text-emerald-400" />;
    }
    return <XCircle className="w-5 h-5 text-red-400" />;
  };

  const getStatusBadge = (success) => {
    if (success) {
      return (
        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
          PASSED
        </span>
      );
    }
    return (
      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-red-500/10 text-red-400 border border-red-500/30">
        FAILED
      </span>
    );
  };

  return (
    <div className="space-y-4">
      <Card className="bg-slate-900/50 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Play className="w-5 h-5 text-pink-400" />
            Test Connector
          </CardTitle>
          <CardDescription className="text-slate-400">
            Execute test requests to validate connector functionality
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Test Button */}
          {!results && (
            <Button
              onClick={handleTest}
              disabled={loading}
              data-testid="btn-run-tests"
              className="w-full bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 text-white font-medium py-6"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Running Tests...
                </>
              ) : (
                <>
                  <Play className="w-5 h-5 mr-2" />
                  Run Connector Tests
                </>
              )}
            </Button>
          )}

          {/* Test Results Summary */}
          {results && (
            <div className="space-y-4">
              {/* Overall Status */}
              <div className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                <div className="flex items-center gap-3">
                  {getStatusIcon(results.success)}
                  <div>
                    <h4 className="text-lg font-semibold text-white">Test Results</h4>
                    <p className="text-sm text-slate-400">
                      {results.success ? 'All tests passed successfully' : 'Some tests failed'}
                    </p>
                  </div>
                </div>
                {getStatusBadge(results.success)}
              </div>

              {/* Metrics */}
              {results.metrics && (
                <div className="grid grid-cols-3 gap-4">
                  <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                    <p className="text-sm text-slate-400 mb-1">Total Endpoints</p>
                    <p className="text-2xl font-bold text-white">{results.metrics.total_endpoints}</p>
                  </div>
                  <div className="p-4 bg-emerald-500/10 rounded-lg border border-emerald-500/30">
                    <p className="text-sm text-emerald-400 mb-1">Passed</p>
                    <p className="text-2xl font-bold text-emerald-400">{results.metrics.passed}</p>
                  </div>
                  <div className="p-4 bg-red-500/10 rounded-lg border border-red-500/30">
                    <p className="text-sm text-red-400 mb-1">Failed</p>
                    <p className="text-2xl font-bold text-red-400">{results.metrics.failed}</p>
                  </div>
                </div>
              )}

              {/* Progress Bar */}
              {results.metrics && results.metrics.total_endpoints > 0 && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm text-slate-400">
                    <span>Success Rate</span>
                    <span>{Math.round((results.metrics.passed / results.metrics.total_endpoints) * 100)}%</span>
                  </div>
                  <Progress 
                    value={(results.metrics.passed / results.metrics.total_endpoints) * 100} 
                    className="h-2 bg-slate-700"
                  />
                </div>
              )}

              {/* Errors */}
              {results.errors && results.errors.length > 0 && (
                <div className="p-4 bg-red-500/10 rounded-lg border border-red-500/30">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertCircle className="w-5 h-5 text-red-400" />
                    <h4 className="font-semibold text-red-400">Errors</h4>
                  </div>
                  <ul className="space-y-1 text-sm text-red-300">
                    {results.errors.map((error, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-red-500 mt-0.5">•</span>
                        <span>{error}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Detailed Results */}
              {results.results && results.results.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-slate-300">Endpoint Test Details</h4>
                  {results.results.map((result, idx) => (
                    <div
                      key={idx}
                      data-testid={`test-result-${idx}`}
                      className="p-4 bg-slate-800/50 rounded-lg border border-slate-700"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          {getStatusIcon(result.success)}
                          <span className="font-mono text-sm text-white">{result.endpoint_id}</span>
                        </div>
                        {getStatusBadge(result.success)}
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 text-sm mt-3">
                        {result.method && (
                          <div>
                            <span className="text-slate-400">Method:</span>
                            <span className="text-white ml-2 font-mono">{result.method}</span>
                          </div>
                        )}
                        {result.status_code && (
                          <div>
                            <span className="text-slate-400">Status:</span>
                            <span className="text-white ml-2 font-mono">{result.status_code}</span>
                          </div>
                        )}
                        {result.latency_ms && (
                          <div>
                            <span className="text-slate-400">Latency:</span>
                            <span className="text-white ml-2">{result.latency_ms}ms</span>
                          </div>
                        )}
                        {result.url && (
                          <div className="col-span-2">
                            <span className="text-slate-400">URL:</span>
                            <span className="text-white ml-2 font-mono text-xs break-all">{result.url}</span>
                          </div>
                        )}
                      </div>

                      {result.response_preview && (
                        <div className="mt-3">
                          <p className="text-xs text-slate-400 mb-1">Response Preview:</p>
                          <pre className="text-xs bg-slate-900 p-2 rounded border border-slate-700 overflow-x-auto text-slate-300">
                            {result.response_preview}
                          </pre>
                        </div>
                      )}

                      {result.error && (
                        <div className="mt-3 p-2 bg-red-500/10 rounded border border-red-500/30">
                          <p className="text-xs text-red-400">{result.error}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Retest Button */}
              <Button
                onClick={handleTest}
                disabled={loading}
                variant="outline"
                data-testid="btn-retest"
                className="w-full border-slate-600 text-slate-300 hover:bg-slate-800"
              >
                <Play className="w-4 h-4 mr-2" />
                Run Tests Again
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default TestResults;
