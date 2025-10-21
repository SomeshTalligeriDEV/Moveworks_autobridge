import React, { useState } from 'react';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Loader2, Rocket, CheckCircle2, TrendingUp, Zap, Target, Activity } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const DemoDeployer = ({ yamlContent }) => {
  const [loading, setLoading] = useState(false);
  const [deployed, setDeployed] = useState(false);
  const [deploymentResult, setDeploymentResult] = useState(null);

  const handleDeploy = async () => {
    setLoading(true);
    try {
      const response = await axios.post(`${API}/deploy-moveworks`, {
        yaml_content: yamlContent
      });

      const result = response.data.deployment_details;
      setDeploymentResult(result);
      setDeployed(true);

      if (result.success) {
        toast.success('Connector deployed successfully!');
      } else {
        toast.error('Deployment failed');
      }
    } catch (error) {
      toast.error('Failed to deploy connector');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card className="bg-slate-900/50 border-slate-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Rocket className="w-5 h-5 text-emerald-400" />
            Deploy to Moveworks
          </CardTitle>
          <CardDescription className="text-slate-400">
            Simulate end-to-end flow: Fetch data → Create ServiceNow incident → Moveworks enrichment
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Deploy Button */}
          {!deployed && (
            <Button
              onClick={handleDeploy}
              disabled={loading}
              data-testid="btn-deploy"
              className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-medium py-6"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Deploying...
                </>
              ) : (
                <>
                  <Rocket className="w-5 h-5 mr-2" />
                  Deploy Connector Demo
                </>
              )}
            </Button>
          )}

          {/* Deployment Results */}
          {deployed && deploymentResult && (
            <div className="space-y-6 animate-fade-in">
              {/* Success Banner */}
              {deploymentResult.success && (
                <div className="flex items-center gap-3 p-4 bg-emerald-500/10 rounded-lg border border-emerald-500/30">
                  <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                  <div>
                    <h4 className="text-lg font-semibold text-emerald-400">Deployment Successful!</h4>
                    <p className="text-sm text-emerald-300">Connector integrated with Moveworks and ServiceNow</p>
                  </div>
                </div>
              )}

              {/* KPI Metrics */}
              {deploymentResult.metrics && (
                <div>
                  <h4 className="text-sm font-semibold text-slate-300 mb-3">📊 Performance Metrics</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 bg-indigo-500/10 rounded-lg border border-indigo-500/30">
                      <div className="flex items-center justify-between mb-2">
                        <Zap className="w-5 h-5 text-indigo-400" />
                        <TrendingUp className="w-4 h-4 text-indigo-400" />
                      </div>
                      <p className="text-2xl font-bold text-white">{deploymentResult.metrics.integration_time_seconds}s</p>
                      <p className="text-xs text-indigo-300 mt-1">Integration Time</p>
                      <p className="text-xs text-indigo-400 font-semibold mt-1">90% faster than manual</p>
                    </div>

                    <div className="p-4 bg-purple-500/10 rounded-lg border border-purple-500/30">
                      <div className="flex items-center justify-between mb-2">
                        <Target className="w-5 h-5 text-purple-400" />
                        <TrendingUp className="w-4 h-4 text-purple-400" />
                      </div>
                      <p className="text-2xl font-bold text-white">{deploymentResult.metrics.error_reduction_percent}%</p>
                      <p className="text-xs text-purple-300 mt-1">Error Reduction</p>
                      <p className="text-xs text-purple-400 font-semibold mt-1">AI-powered accuracy</p>
                    </div>

                    <div className="p-4 bg-emerald-500/10 rounded-lg border border-emerald-500/30">
                      <div className="flex items-center justify-between mb-2">
                        <Activity className="w-5 h-5 text-emerald-400" />
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      </div>
                      <p className="text-2xl font-bold text-white">
                        {deploymentResult.metrics.automation_success ? '✓' : '✗'}
                      </p>
                      <p className="text-xs text-emerald-300 mt-1">Automation Status</p>
                      <p className="text-xs text-emerald-400 font-semibold mt-1">Fully automated</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Enriched Data */}
              {deploymentResult.enriched_data && (
                <div>
                  <h4 className="text-sm font-semibold text-slate-300 mb-3">🔍 Enriched User Data</h4>
                  <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      {Object.entries(deploymentResult.enriched_data).map(([key, value]) => (
                        <div key={key}>
                          <span className="text-slate-400">{key}:</span>
                          <span className="text-white ml-2 font-mono text-xs">{String(value)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ServiceNow Incident */}
              {deploymentResult.servicenow_incident && (
                <div>
                  <h4 className="text-sm font-semibold text-slate-300 mb-3">🎫 ServiceNow Incident</h4>
                  <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="bg-blue-500/10 text-blue-400 border-blue-500/30">
                          {deploymentResult.servicenow_incident.number}
                        </Badge>
                        <Badge variant="outline" className="bg-yellow-500/10 text-yellow-400 border-yellow-500/30">
                          {deploymentResult.servicenow_incident.state}
                        </Badge>
                      </div>
                    </div>
                    <p className="text-sm text-slate-300 mb-2">{deploymentResult.servicenow_incident.short_description}</p>
                    {deploymentResult.servicenow_incident.description && (
                      <pre className="text-xs bg-slate-900 p-3 rounded border border-slate-700 overflow-x-auto text-slate-400">
                        {deploymentResult.servicenow_incident.description}
                      </pre>
                    )}
                  </div>
                </div>
              )}

              {/* Moveworks Action */}
              {deploymentResult.moveworks_action && (
                <div>
                  <h4 className="text-sm font-semibold text-slate-300 mb-3">🤖 Moveworks Agent Action</h4>
                  <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                    <div className="flex items-center justify-between mb-3">
                      <Badge variant="outline" className="bg-green-500/10 text-green-400 border-green-500/30">
                        {deploymentResult.moveworks_action.action_id}
                      </Badge>
                      <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/30">
                        {deploymentResult.moveworks_action.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-300 mb-2">{deploymentResult.moveworks_action.agent_response}</p>
                    {deploymentResult.moveworks_action.confidence_score && (
                      <div className="mt-2">
                        <span className="text-xs text-slate-400">Confidence Score: </span>
                        <span className="text-xs text-emerald-400 font-semibold">
                          {(deploymentResult.moveworks_action.confidence_score * 100).toFixed(0)}%
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Audit Log */}
              {deploymentResult.audit_log && (
                <div>
                  <h4 className="text-sm font-semibold text-slate-300 mb-3">📋 Audit Trail</h4>
                  <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                    <div className="space-y-2">
                      {deploymentResult.audit_log.steps && deploymentResult.audit_log.steps.map((step, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-sm">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5" />
                          <span className="text-slate-300">{step}</span>
                        </div>
                      ))}
                    </div>
                    <div className="mt-3 pt-3 border-t border-slate-700 text-xs text-slate-400">
                      Timestamp: {deploymentResult.audit_log.timestamp}
                    </div>
                  </div>
                </div>
              )}

              {/* Redeploy Button */}
              <Button
                onClick={handleDeploy}
                disabled={loading}
                variant="outline"
                data-testid="btn-redeploy"
                className="w-full border-slate-600 text-slate-300 hover:bg-slate-800"
              >
                <Rocket className="w-4 h-4 mr-2" />
                Deploy Again
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default DemoDeployer;
