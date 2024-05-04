import { z } from 'zod';

export const CreateCsrpCode = z.object({
  groupId: z.string().min(1),
  storeId: z.string().optional().nullable(),
});
export type CreateCsrpCode = z.infer<typeof CreateCsrpCode>;

export const ValidateCsrpCode = z.object({
  csrpCode: z.string().min(1),
});
export type ValidateCsrpCode = z.infer<typeof ValidateCsrpCode>;

export const CsrpCode = z.object({
  code: z.string().min(1),
});
export type CsrpCode = z.infer<typeof CsrpCode>;

export const CsrpCodeData = z.object({
  groupId: z.string().min(1),
  storeId: z.string().optional().nullable(),
});
export type CsrpCodeData = z.infer<typeof CsrpCodeData>;
