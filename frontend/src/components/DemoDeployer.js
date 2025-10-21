import React, { useState } from 'react';
import { useDeployConnector } from '@/hooks/useApiCall';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Rocket, CheckCircle2, TrendingUp, Zap, Target, Activity, ExternalLink } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import Confetti from 'react-confetti';
import { motion } from 'framer-motion';
import { storage } from '@/utils/storage';

const DemoDeployer = ({ yamlContent, connectorId }) => {
  const [deploymentResult, setDeploymentResult] = useState(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const deployConnector = useDeployConnector({
    onSuccess: (data) => {
      const result = data.deployment_details;
      setDeploymentResult(result);
      
      if (result.success) {
        setShowConfetti(true);
        setShowModal(true);
        setTimeout(() => setShowConfetti(false), 5000); // 5s confetti
      }

      // Track metrics
      storage.saveMetrics({
        action: 'deploy',
        success: result.success,
        duration: Date.now()
      });
    }
  });

  const handleDeploy = () => {
    deployConnector.mutate({ yaml_content: yamlContent });
  };

  return (
    <>
      {/* Confetti celebration - subtle but fun */}
      {showConfetti && (
        <Confetti
          width={window.innerWidth}
          height={window.innerHeight}
          recycle={false}
          numberOfPieces={200}
          gravity={0.3}
        />
      )}

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-4"
      >
        <Card className="bg-slate-900/50 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Rocket className="w-5 h-5 text-emerald-400" />
              Deploy Connector
            </CardTitle>
            <CardDescription className="text-slate-400">
              Simulate end-to-end integration with ServiceNow and Moveworks
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Deploy Button */}
            {!deploymentResult && (
              <Button
                onClick={handleDeploy}
                disabled={deployConnector.isPending}
                data-testid="btn-deploy"
                className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-medium py-6"
              >
                {deployConnector.isPending ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Deploying to Moveworks...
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
            {deploymentResult && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6"
              >
                {/* Success Banner */}
                {deploymentResult.success && (
                  <div className="flex items-center gap-3 p-4 bg-emerald-500/10 rounded-lg border border-emerald-500/30">
                    <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                    <div>
                      <h4 className="text-lg font-semibold text-emerald-400">Deployment Successful!</h4>
                      <p className="text-sm text-emerald-300">Connector live with Moveworks & ServiceNow</p>
                    </div>
                  </div>
                )}

                {/* KPI Metrics - Dynamic from response */}
                {deploymentResult.metrics && (
                  <div>
                    <h4 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
                      <TrendingUp className="w-4 h-4" />
                      Performance Impact
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.1 }}
                        className="p-4 bg-indigo-500/10 rounded-lg border border-indigo-500/30"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <Zap className="w-5 h-5 text-indigo-400" />
                          <TrendingUp className="w-4 h-4 text-indigo-400" />
                        </div>
                        <p className="text-2xl font-bold text-white">{deploymentResult.metrics.integration_time_seconds}s</p>
                        <p className="text-xs text-indigo-300 mt-1">Integration Time</p>
                        <p className="text-xs text-indigo-400 font-semibold mt-1">vs. 2 weeks manual</p>
                      </motion.div>

                      <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className="p-4 bg-purple-500/10 rounded-lg border border-purple-500/30"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <Target className="w-5 h-5 text-purple-400" />
                          <TrendingUp className="w-4 h-4 text-purple-400" />
                        </div>
                        <p className="text-2xl font-bold text-white">{deploymentResult.metrics.error_reduction_percent}%</p>
                        <p className="text-xs text-purple-300 mt-1">Error Reduction</p>
                        <p className="text-xs text-purple-400 font-semibold mt-1">AI validation</p>
                      </motion.div>

                      <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        className="p-4 bg-emerald-500/10 rounded-lg border border-emerald-500/30"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <Activity className="w-5 h-5 text-emerald-400" />
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        </div>
                        <p className="text-2xl font-bold text-white">
                          {deploymentResult.metrics.automation_success ? '✓' : '✗'}
                        </p>
                        <p className="text-xs text-emerald-300 mt-1">Automation</p>
                        <p className="text-xs text-emerald-400 font-semibold mt-1">100% automated</p>
                      </motion.div>
                    </div>
                  </div>
                )}

                {/* ServiceNow Incident */}
                {deploymentResult.servicenow_incident && (
                  <div>
                    <h4 className="text-sm font-semibold text-slate-300 mb-3">ServiceNow Incident Created</h4>
                    <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="bg-blue-500/10 text-blue-400 border-blue-500/30">
                            {deploymentResult.servicenow_incident.number || 'INC0010123'}
                          </Badge>
                          <Badge variant="outline" className="bg-yellow-500/10 text-yellow-400 border-yellow-500/30">
                            {deploymentResult.servicenow_incident.state || 'New'}
                          </Badge>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-slate-400 hover:text-slate-300"
                          onClick={() => toast.info('Demo mode - no real incident')}
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Button>
                      </div>
                      <p className="text-sm text-slate-300 mb-2">
                        {deploymentResult.servicenow_incident.short_description}
                      </p>
                      {deploymentResult.servicenow_incident.description && (
                        <pre className="text-xs bg-slate-900 p-3 rounded border border-slate-700 overflow-x-auto text-slate-400 whitespace-pre-wrap">
                          {deploymentResult.servicenow_incident.description}
                        </pre>
                      )}
                    </div>
                  </div>
                )}

                {/* Moveworks Action */}
                {deploymentResult.moveworks_action && (
                  <div>
                    <h4 className="text-sm font-semibold text-slate-300 mb-3">Moveworks Agent Enrichment</h4>
                    <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex gap-2">
                          <Badge variant="outline" className="bg-green-500/10 text-green-400 border-green-500/30">
                            {deploymentResult.moveworks_action.action_id}
                          </Badge>
                          <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/30">
                            {deploymentResult.moveworks_action.status}
                          </Badge>
                        </div>
                      </div>
                      <p className="text-sm text-slate-300 mb-2">
                        {deploymentResult.moveworks_action.agent_response}
                      </p>
                      {deploymentResult.moveworks_action.confidence_score && (
                        <div className="mt-2 flex items-center gap-2">
                          <span className="text-xs text-slate-400">Confidence:</span>
                          <div className="flex-1 h-2 bg-slate-700 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${deploymentResult.moveworks_action.confidence_score * 100}%` }}
                              transition={{ duration: 1, delay: 0.5 }}
                              className="h-full bg-gradient-to-r from-emerald-500 to-teal-500"
                            />
                          </div>
                          <span className="text-xs text-emerald-400 font-semibold">
                            {(deploymentResult.moveworks_action.confidence_score * 100).toFixed(0)}%
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Enriched Data */}
                {deploymentResult.enriched_data && (
                  <div>
                    <h4 className="text-sm font-semibold text-slate-300 mb-3">Enriched User Data</h4>
                    <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        {Object.entries(deploymentResult.enriched_data).map(([key, value]) => (
                          <div key={key}>
                            <span className="text-slate-400 capitalize">{key.replace('_', ' ')}:</span>
                            <span className="text-white ml-2 font-mono text-xs">{String(value)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Audit Log */}
                {deploymentResult.audit_log && deploymentResult.audit_log.steps && (
                  <div>
                    <h4 className="text-sm font-semibold text-slate-300 mb-3">Audit Trail</h4>
                    <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                      <div className="space-y-2">
                        {deploymentResult.audit_log.steps.map((step, idx) => (
                          <motion.div
                            key={idx}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="flex items-start gap-2 text-sm"
                          >
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5" />
                            <span className="text-slate-300">{step}</span>
                          </motion.div>
                        ))}
                      </div>
                      <div className="mt-3 pt-3 border-t border-slate-700 text-xs text-slate-400">
                        Timestamp: {new Date(deploymentResult.audit_log.timestamp).toLocaleString()}
                      </div>
                    </div>
                  </div>
                )}

                {/* Redeploy Button */}
                <Button
                  onClick={handleDeploy}
                  disabled={deployConnector.isPending}
                  variant="outline"
                  data-testid="btn-redeploy"
                  className="w-full border-slate-600 text-slate-300 hover:bg-slate-800"
                >
                  {deployConnector.isPending ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Rocket className="w-4 h-4 mr-2" />
                  )}
                  Deploy Again
                </Button>
              </motion.div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Success Modal - bonus UX */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="bg-slate-800 border-slate-700">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <CheckCircle2 className="w-6 h-6 text-emerald-400" />
              Deployment Complete!
            </DialogTitle>
            <DialogDescription className="text-slate-400">
              Your connector is now live and enriching Moveworks agents
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-4 bg-emerald-500/10 rounded-lg border border-emerald-500/30">
              <p className="text-sm text-emerald-300 mb-2">
                🎉 Congrats! You just automated what used to take weeks.
              </p>
              <p className="text-xs text-emerald-400">
                Next steps: Test with real APIs, deploy to production, or create more connectors!
              </p>
            </div>
            <Button
              onClick={() => setShowModal(false)}
              className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700"
            >
              Awesome!
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default DemoDeployer;
