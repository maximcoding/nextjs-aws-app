import { Callback, Context } from 'aws-lambda';
import { addHours } from 'date-fns';
import { ZodError } from 'zod';
import { getClient as getSsmClient, SsmProvider } from '@utils/ssm-provider';
import { getS3Client, S3Client } from '@utils/s3-client';
import {
  PrismaClient,
  getClient as getPrismaClient,
  PosIntegrationTokenStatus,
} from '@utils/prisma';
import { CryptoUtils, getUtils } from '/opt/nodejs/cryptoUtils';
import {
  GenerateIntegrationTokenQueryParams,
  WithClientSecret,
} from '../validators';

type GenerateIntegrationTokenEvent = {
  queryStringParameters?: GenerateIntegrationTokenQueryParams;
};

export const handler = async (
  event: GenerateIntegrationTokenEvent,
  context: Context,
  callback: Callback,
  s3Client?: S3Client,
  ssmProvider?: SsmProvider,
  cryptoUtils?: CryptoUtils,
  prismaClient?: PrismaClient
) => {
  console.log(JSON.stringify({ event, context }));

  try {
    const { client_id: clientId, client_secret: clientSecret } =
      WithClientSecret.parse(event.queryStringParameters);

    const _s3Client = getS3Client(s3Client);

    const legacyIntegrations = await _s3Client.getLegacyPosIntegrationFile();
    const legacyIntegrationByClientId = legacyIntegrations.find(
      (integration) => integration.clientId === clientId
    );

    if (!legacyIntegrationByClientId) {
      console.error(
        'Missing integration configuration for client ID:',
        clientId
      );

      return {
        statusCode: '403',
      };
    }

    const ssmClient = getSsmClient(ssmProvider);

    const legacyIntegrationClientSecret = await ssmClient.getSecret<string>(
      legacyIntegrationByClientId.clientSecret
    );

    if (!legacyIntegrationClientSecret) {
      throw new Error(`Missing client secret for client ID: ${clientId}`);
    }

    if (legacyIntegrationClientSecret !== clientSecret) {
      return {
        statusCode: '403',
      };
    }

    const crypto = await getUtils(cryptoUtils);
    const prisma = await getPrismaClient(prismaClient);

    const generationTime = new Date();
    const expirationTime = addHours(generationTime, 1);

    const integrationToken = crypto.createHash(`${clientId}_${generationTime}`);

    await prisma.posIntegrationToken.create({
      data: {
        clientId,
        status: PosIntegrationTokenStatus.pending,
        expiration: expirationTime,
        token: integrationToken,
        greenInvoices: false,
        tokenExchanged: false,
      },
    });

    return {
      statusCode: '200',
      body: JSON.stringify({ integrationToken, success: true }),
    };
  } catch (error) {
    if (error instanceof ZodError) {
      return {
        statusCode: '400',
        body: JSON.stringify({
          message: 'Invalid or missing params: "client_id", "client_secret"',
        }),
      };
    }

    console.error(
      'Generating integration token failed with an error: ',
      error.message
    );

    return {
      statusCode: '500',
    };
  }
};
