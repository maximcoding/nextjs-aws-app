import { S3Client } from './types';
import s3ClientFactory from './';

export const getS3Client = (s3Client?: S3Client): S3Client => {
  if (s3Client) {
    return s3Client;
  }

  const bucketRegion = process.env.BUCKET_REGION;
  const bucketName = process.env.BUCKET_NAME;

  if (!bucketRegion || !bucketName) {
    throw new Error('Missing bucket region or name');
  }

  return s3ClientFactory({ bucketName, bucketRegion });
};
