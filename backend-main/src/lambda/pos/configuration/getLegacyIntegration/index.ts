import { GraphQLEvent } from '../../../types';
import { Callback, Context } from 'aws-lambda';
import { getS3Client, S3Client, LegacyIntegration } from '@utils/s3-client';

type GetLegacyIntegrationEvent = GraphQLEvent<{ clientId: string }>;

export const handler = async (
  event: GetLegacyIntegrationEvent,
  context: Context,
  callback: Callback,
  s3Client?: S3Client
): Promise<void | LegacyIntegration> => {
  console.log(JSON.stringify({ event, context }));

  try {
    const clientId = event.arguments?.clientId || null;

    if (!clientId) {
      throw new Error('Missing client ID');
    }

    const client = getS3Client(s3Client);

    const result = await client.getLegacyPosIntegrationFile();

    const legacyIntegration = result.find(
      (integration) => integration.clientId === clientId
    );

    if (!legacyIntegration) {
      throw new Error(`Missing integration for given client ID: ${clientId}`);
    }

    return legacyIntegration;
  } catch (error) {
    console.error(
      'Getting POS legacy integration failed with an error: ',
      error.message
    );
    callback(error, null);
  }
};
