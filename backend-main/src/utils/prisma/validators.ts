import { z } from 'zod';

export const DatabaseCredentials = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
  host: z.string().min(1),
  collectionName: z.string().min(1),
});

export type DatabaseCredentials = z.infer<typeof DatabaseCredentials>;
