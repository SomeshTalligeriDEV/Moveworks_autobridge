import { z } from 'zod';

// Zod schemas for validation - keeps data clean

export const openAPISchema = z.object({
  openapi: z.string(),
  info: z.object({
    title: z.string(),
    version: z.string()
  }),
  paths: z.record(z.any()),
}).passthrough(); // Allow extra fields

export const dbSchemaSchema = z.string().min(10, 'Schema too short');

export const apiUrlSchema = z.string().url('Invalid URL format');

// Quick validation helper
export const validateInput = (type, data) => {
  try {
    switch (type) {
      case 'openapi':
        openAPISchema.parse(JSON.parse(data));
        return { valid: true };
      case 'db':
        dbSchemaSchema.parse(data);
        return { valid: true };
      case 'url':
        apiUrlSchema.parse(data);
        return { valid: true };
      default:
        return { valid: false, error: 'Unknown type' };
    }
  } catch (e) {
    return { valid: false, error: e.errors?.[0]?.message || e.message };
  }
};
