// LocalStorage helpers - because state shouldn't disappear on refresh

const STORAGE_KEYS = {
  YAML_CONTENT: 'autobridge_yaml',
  WORKFLOW_STATE: 'autobridge_workflow',
  PARSED_SCHEMA: 'autobridge_schema',
  METRICS: 'autobridge_metrics'
};

export const storage = {
  // Save YAML with timestamp for version tracking
  saveYaml: (content) => {
    try {
      localStorage.setItem(STORAGE_KEYS.YAML_CONTENT, content);
      localStorage.setItem(`${STORAGE_KEYS.YAML_CONTENT}_timestamp`, Date.now().toString());
    } catch (e) {
      console.error('LocalStorage full?', e);
    }
  },

  loadYaml: () => {
    try {
      return localStorage.getItem(STORAGE_KEYS.YAML_CONTENT);
    } catch (e) {
      return null;
    }
  },

  // Workflow persistence
  saveWorkflowState: (step, data) => {
    try {
      const state = JSON.parse(localStorage.getItem(STORAGE_KEYS.WORKFLOW_STATE) || '{}');
      state[step] = { ...data, timestamp: Date.now() };
      localStorage.setItem(STORAGE_KEYS.WORKFLOW_STATE, JSON.stringify(state));
    } catch (e) {
      console.error('Failed to save workflow state', e);
    }
  },

  loadWorkflowState: () => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.WORKFLOW_STATE) || '{}');
    } catch (e) {
      return {};
    }
  },

  // Metrics tracking for dynamic KPIs
  saveMetrics: (metrics) => {
    try {
      const existing = JSON.parse(localStorage.getItem(STORAGE_KEYS.METRICS) || '[]');
      existing.push({ ...metrics, timestamp: Date.now() });
      // Keep last 50 runs
      localStorage.setItem(STORAGE_KEYS.METRICS, JSON.stringify(existing.slice(-50)));
    } catch (e) {
      console.error('Metrics save failed', e);
    }
  },

  getMetrics: () => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.METRICS) || '[]');
    } catch (e) {
      return [];
    }
  },

  clear: () => {
    Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
  }
};
