import { useMutation } from '@tanstack/react-query';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Custom hook for API calls - handles loading, errors, retries like a pro
export const useApiCall = (endpoint, options = {}) => {
  const {
    successMessage,
    errorMessage,
    onSuccess,
    onError,
    retries = 2
  } = options;

  return useMutation({
    mutationFn: async (data) => {
      const response = await axios.post(`${API}${endpoint}`, data, {
        timeout: 30000 // 30s timeout - APIs can be slow
      });
      return response.data;
    },
    retry: retries,
    onSuccess: (data) => {
      if (successMessage) {
        toast.success(successMessage);
      }
      onSuccess?.(data);
    },
    onError: (error) => {
      const msg = error.response?.data?.detail || errorMessage || 'Something went wrong';
      toast.error(msg);
      onError?.(error);
    }
  });
};

// Specific API hooks - keeping it DRY
export const useAnalyzeApi = (options) => 
  useApiCall('/analyze', { 
    successMessage: 'API analyzed successfully!', 
    ...options 
  });

export const useGenerateYaml = (options) => 
  useApiCall('/generate-yaml', { 
    successMessage: 'YAML generated!', 
    ...options 
  });

export const useTestConnector = (options) => 
  useApiCall('/test-connector', { 
    successMessage: 'Tests completed!', 
    ...options 
  });

export const useDeployConnector = (options) => 
  useApiCall('/deploy-moveworks', { 
    successMessage: 'Deployment successful!', 
    ...options 
  });
