import { z } from 'zod';

export const CloverCredentials = z.object({
  appId: z.string().min(1),
  appSecret: z.string().min(1),
  env: z.string().min(1),
});
export type CloverCredentials = z.infer<typeof CloverCredentials>;
