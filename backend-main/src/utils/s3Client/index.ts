import {
  GetObjectCommand,
  S3Client as SdkS3Client,
  PutObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import {
  LegacyIntegration,
  LegacyIntegrationSchema,
  PutObjectParams,
  S3Client,
  S3ClientParams,
} from './types';
import { SafeParseSuccess } from 'zod';

export { getS3Client } from './getS3Client';
export * from './types';

const LEGACY_INTEGRATIONS_FILE_NAME = 'legacyIntegrations.json';

export default (params: S3ClientParams): S3Client => {
  if (!params.bucketRegion || !params.bucketName) {
    throw new Error('Missing required params for S3 client');
  }

  const s3Client = new SdkS3Client({ region: params.bucketRegion });

  const getObject = async (key: string) => {
    const getCommand = new GetObjectCommand({
      Bucket: params.bucketName,
      Key: key,
    });

    const response = await s3Client.send(getCommand);

    if (!response || !response.Body) {
      throw new Error('Missing response body');
    }

    return response.Body;
  };

  return {
    getObjectAsString: async (key) => {
      try {
        const objectContent = await getObject(key);

        return await objectContent.transformToString();
      } catch (error) {
        if (error.Code === 'NoSuchKey') {
          console.warn('Object not found');
          return null;
        }

        throw error;
      }
    },
    putObject: async (input: PutObjectParams) => {
      const command = new PutObjectCommand({
        ...input,
        Bucket: params.bucketName,
      });

      const response = await s3Client.send(command);

      return response;
    },
    getUrl: (path: string) => {
      return `https://${params.bucketName}.s3.${params.bucketRegion}.amazonaws.com/${path}`;
    },
    getPreSignedUrl: async (fileName) => {
      const command = new PutObjectCommand({
        Bucket: params.bucketName,
        Key: fileName,
      });

      return getSignedUrl(s3Client, command, { expiresIn: 3600 });
    },
    getLegacyPosIntegrationFile: async () => {
      const objectContent = await getObject(LEGACY_INTEGRATIONS_FILE_NAME);

      const transformedFile = await objectContent.transformToString();
      const parsedFile = JSON.parse(transformedFile);

      if (!Array.isArray(parsedFile)) {
        throw new Error('Invalid configuration format - should be an array');
      }

      const fileValidationResult = parsedFile.map((configuration) =>
        LegacyIntegrationSchema.safeParse(configuration)
      );

      console.error(
        'Invalid configurations: ',
        fileValidationResult.filter((result) => !result.success)
      );

      return fileValidationResult
        .filter(
          (result): result is SafeParseSuccess<LegacyIntegration> =>
            result.success
        )
        .map((result) => result.data);
    },
  };
};
