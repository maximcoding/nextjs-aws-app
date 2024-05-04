import { z } from 'zod';

export const IntegrationCallbacks = z.object({
  success: z.string().min(1),
  error: z.string().min(1),
  chooseLocation: z.string().min(1).optional(),
});

export type IntegrationCallbacks = z.infer<typeof IntegrationCallbacks>;

export const IntegrationParameters = z.object({
  code: z.string(),
  callbacks: IntegrationCallbacks,
});

export type IntegrationParameters = z.infer<typeof IntegrationParameters>;
