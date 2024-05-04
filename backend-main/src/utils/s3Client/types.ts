import {
  PutObjectAclCommandOutput,
  PutObjectCommandInput,
} from '@aws-sdk/client-s3';
import { z } from 'zod';

export type S3ClientParams = {
  bucketRegion: string;
  bucketName: string;
};

export const LegacyIntegrationSchema = z.object({
  clientId: z.string().min(1),
  clientSecret: z.string().min(1),
  type: z.string().min(1),
  icon: z.string().min(1),
  greenInvoicesIntegration: z.boolean(),
  defaultCurrency: z.string().optional().nullable(),
});
export type LegacyIntegration = z.infer<typeof LegacyIntegrationSchema>;

export interface S3Client {
  getObjectAsString: (key: string) => Promise<string | null>;
  putObject: (params: PutObjectParams) => Promise<PutObjectAclCommandOutput>;
  getUrl: (path: string) => string;
  getPreSignedUrl: (fileName: string) => Promise<string>;
  getLegacyPosIntegrationFile: () => Promise<LegacyIntegration[]>;
}

export type PutObjectParams = Omit<PutObjectCommandInput, 'Bucket'>;
