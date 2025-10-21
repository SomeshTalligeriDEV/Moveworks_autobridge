import React, { useState } from 'react';
import { useTestConnector } from '@/hooks/useApiCall';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Play, CheckCircle2, XCircle, AlertCircle, TrendingUp } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { storage } from '@/utils/storage';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

const TestResults = ({ yamlContent, onTestCompleted, testResults }) => {
  const [results, setResults] = useState(testResults);
  const [useMock, setUseMock] = useState(true); // Default to mock for demo

  const testConnector = useTestConnector({
    onSuccess: (data) => {
      setResults(data);
      onTestCompleted(data);
      // Track for KPIs
      storage.saveMetrics({
        action: 'test',
        success: data.success,
        duration: Date.now()
      });
    }
  });

  const handleTest = () => {
    testConnector.mutate({
      yaml_content: yamlContent,
      use_mock: useMock
    });
  };

  // Prepare chart data from results
  const latencyData = results?.results
    ?.filter(r => r.latency_ms)
    .map((r, idx) => ({
      name: r.endpoint_id?.substring(0, 15) || `EP${idx}`,
      latency: r.latency_ms,
      status: r.status_code
    })) || [];

  const statusData = results?.results
    ?.reduce((acc, r) => {
      const status = r.success ? 'Passed' : 'Failed';
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {});

  const chartData = statusData ? [
    { name: 'Passed', value: statusData.Passed || 0, fill: '#10b981' },
    { name: 'Failed', value: statusData.Failed || 0, fill: '#ef4444' }
  ] : [];

  const getStatusIcon = (success) => {
    return success 
      ? <CheckCircle2 className="w-5 h-5 text-emerald-400" />
      : <XCircle className="w-5 h-5 text-red-400" />;
  };

  const getStatusBadge = (success) => {
    return success ? (
      <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/30">
        PASSED
      </Badge>
    ) : (
      <Badge variant="outline" className="bg-red-500/10 text-red-400 border-red-500/30">
        FAILED
      </Badge>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <Card className="bg-slate-900/50 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Play className="w-5 h-5 text-pink-400" />
            Connector Tests
          </CardTitle>
          <CardDescription className="text-slate-400">
            Execute real or mock HTTP requests to validate endpoints
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Mock toggle - pro UX */}
          {!results && (
            <div className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg border border-slate-700">
              <div className="flex items-center gap-3">
                <Switch 
                  id="mock-mode" 
                  checked={useMock} 
                  onCheckedChange={setUseMock}
                />
                <Label htmlFor="mock-mode" className="text-slate-300 cursor-pointer">
                  Use Mock Server (recommended for demo)
                </Label>
              </div>
              <Badge variant="outline" className={useMock ? 'bg-blue-500/10 text-blue-400' : 'bg-orange-500/10 text-orange-400'}>
                {useMock ? 'Mock Mode' : 'Real API'}
              </Badge>
            </div>
          )}

          {/* Test Button */}
          {!results && (
            <Button
              onClick={handleTest}
              disabled={testConnector.isPending}
              data-testid="btn-run-tests"
              className="w-full bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 text-white font-medium py-6"
            >
              {testConnector.isPending ? (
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

          {/* Test Results */}
          {results && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4"
            >
              {/* Overall Status */}
              <div className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                <div className="flex items-center gap-3">
                  {getStatusIcon(results.success)}
                  <div>
                    <h4 className="text-lg font-semibold text-white">
                      {results.success ? 'All Tests Passed!' : 'Some Tests Failed'}
                    </h4>
                    <p className="text-sm text-slate-400">
                      {results.metrics?.passed || 0} of {results.metrics?.total_endpoints || 0} endpoints validated
                    </p>
                  </div>
                </div>
                {getStatusBadge(results.success)}
              </div>

              {/* Metrics Grid */}
              {results.metrics && (
                <div className="grid grid-cols-3 gap-4">
                  <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                    <p className="text-sm text-slate-400 mb-1">Total</p>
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

              {/* Success Rate Progress */}
              {results.metrics && results.metrics.total_endpoints > 0 && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Success Rate</span>
                    <span className="text-white font-semibold">
                      {Math.round((results.metrics.passed / results.metrics.total_endpoints) * 100)}%
                    </span>
                  </div>
                  <Progress 
                    value={(results.metrics.passed / results.metrics.total_endpoints) * 100} 
                    className="h-2"
                  />
                </div>
              )}

              {/* Charts - only show if we have data */}
              {latencyData.length > 0 && (
                <div className="space-y-4">
                  <h4 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" />
                    Performance Metrics
                  </h4>
                  
                  {/* Latency Chart */}
                  <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                    <p className="text-xs text-slate-400 mb-3">Response Latency (ms)</p>
                    <ResponsiveContainer width="100%" height={150}>
                      <BarChart data={latencyData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                        <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} />
                        <YAxis stroke="#94a3b8" fontSize={10} />
                        <RechartsTooltip 
                          contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }}
                          labelStyle={{ color: '#f1f5f9' }}
                        />
                        <Bar dataKey="latency" fill="#6366f1" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {/* Errors */}
              {results.errors && results.errors.length > 0 && (
                <div className="p-4 bg-red-500/10 rounded-lg border border-red-500/30">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertCircle className="w-5 h-5 text-red-400" />
                    <h4 className="font-semibold text-red-400">Errors Detected</h4>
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
                  <h4 className="text-sm font-semibold text-slate-300">Endpoint Details</h4>
                  {results.results.map((result, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      data-testid={`test-result-${idx}`}
                      className="p-4 bg-slate-800/50 rounded-lg border border-slate-700 hover:border-slate-600 transition-colors"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          {getStatusIcon(result.success)}
                          <span className="font-mono text-sm text-white font-semibold">{result.endpoint_id}</span>
                        </div>
                        {getStatusBadge(result.success)}
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        {result.method && (
                          <div>
                            <span className="text-slate-400">Method:</span>
                            <Badge variant="outline" className="ml-2">{result.method}</Badge>
                          </div>
                        )}
                        {result.status_code && (
                          <div>
                            <span className="text-slate-400">Status:</span>
                            <Badge 
                              variant="outline" 
                              className={`ml-2 ${
                                result.status_code >= 200 && result.status_code < 300 
                                  ? 'bg-emerald-500/10 text-emerald-400' 
                                  : 'bg-red-500/10 text-red-400'
                              }`}
                            >
                              {result.status_code}
                            </Badge>
                          </div>
                        )}
                        {result.latency_ms && (
                          <div>
                            <span className="text-slate-400">Latency:</span>
                            <span className="text-white ml-2 font-mono">{result.latency_ms}ms</span>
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
                          <pre className="text-xs bg-slate-900 p-2 rounded border border-slate-700 overflow-x-auto text-slate-300 max-h-24">
                            {result.response_preview}
                          </pre>
                        </div>
                      )}

                      {result.error && (
                        <div className="mt-3 p-2 bg-red-500/10 rounded border border-red-500/30">
                          <p className="text-xs text-red-400">{result.error}</p>
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              )}

              {/* Retest Button */}
              <Button
                onClick={handleTest}
                disabled={testConnector.isPending}
                variant="outline"
                data-testid="btn-retest"
                className="w-full border-slate-600 text-slate-300 hover:bg-slate-800"
              >
                {testConnector.isPending ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Play className="w-4 h-4 mr-2" />
                )}
                Run Tests Again
              </Button>
            </motion.div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default TestResults;
