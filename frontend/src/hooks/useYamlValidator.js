import { useState, useEffect } from 'react';
import yaml from 'js-yaml';

// Quick hook for YAML validation - battle-tested from past hackathons
export const useYamlValidator = (yamlContent) => {
  const [validation, setValidation] = useState({
    isValid: true,
    errors: [],
    warnings: []
  });

  useEffect(() => {
    if (!yamlContent) {
      setValidation({ isValid: true, errors: [], warnings: [] });
      return;
    }

    try {
      const parsed = yaml.load(yamlContent);
      
      // Basic structure validation
      const errors = [];
      const warnings = [];

      if (!parsed.name) errors.push('Missing "name" field');
      if (!parsed.base_url) errors.push('Missing "base_url" field');
      if (!parsed.endpoints || parsed.endpoints.length === 0) {
        warnings.push('No endpoints defined');
      }

      // Check for common gotchas
      if (parsed.base_url?.includes('localhost') && process.env.NODE_ENV === 'production') {
        warnings.push('Using localhost in production - might not work!');
      }

      setValidation({
        isValid: errors.length === 0,
        errors,
        warnings
      });
    } catch (e) {
      setValidation({
        isValid: false,
        errors: [`Invalid YAML: ${e.message}`],
        warnings: []
      });
    }
  }, [yamlContent]);

  return validation;
};
