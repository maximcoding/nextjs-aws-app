import { ProcessLegacyPosCustomersProps } from './types';

const getProps = (): ProcessLegacyPosCustomersProps => {
  const bucketRegion = process.env.BUCKET_REGION;
  const bucketName = process.env.BUCKET_NAME;

  if (!bucketRegion || !bucketName) {
    throw new Error('Missing S3 params');
  }

  const dynamoDBConsumerPosTable = process.env.DYNAMO_DB_CONSUMER_POS_TABLE;

  if (!dynamoDBConsumerPosTable) {
    throw new Error('Missing DynamoDB params');
  }

  const fileKey = process.env.fileKey;

  if (!fileKey) {
    throw new Error('Missing file key');
  }

  return {
    fileKey,
    dynamoDBConsumerPosTable,
  };
};

export default getProps;
