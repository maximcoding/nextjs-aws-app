import { Callback, Context } from 'aws-lambda';
import { ZodError } from 'zod';
import addYears from 'date-fns/addYears';
import { getClient as getSsmClient, SsmProvider } from '@utils/ssm-provider';
import { getS3Client, S3Client } from '@utils/s3-client';
import { PrismaClient, getClient as getPrismaClient } from '@utils/prisma';
import { CryptoUtils, getUtils } from '/opt/nodejs/cryptoUtils';
import {
  RefreshStoreTokenQueryParams,
  RefreshStoreTokenQueryParamsSchema,
} from '../validators';

type RefreshStoreTokenEvent = {
  queryStringParameters?: RefreshStoreTokenQueryParams;
};

export const handler = async (
  event: RefreshStoreTokenEvent,
  context: Context,
  callback: Callback,
  s3Client?: S3Client,
  ssmProvider?: SsmProvider,
  cryptoUtils?: CryptoUtils,
  prismaClient?: PrismaClient
) => {
  console.log(JSON.stringify({ event, context }));

  try {
    const {
      client_id: clientId,
      client_secret: clientSecret,
      code,
      grant_type: grantType,
    } = RefreshStoreTokenQueryParamsSchema.parse(event.queryStringParameters);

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

    if (grantType !== 'refresh_token') {
      return {
        statusCode: '400',
      };
    }

    const prisma = await getPrismaClient(prismaClient);

    const store = await prisma.store.findFirst({
      where: {
        pos: {
          is: {
            posData: {
              is: {
                refreshToken: code,
              },
            },
          },
        },
      },
    });

    if (!store) {
      return {
        statusCode: '403',
        body: JSON.stringify({ message: 'Invalid code' }),
      };
    }

    const crypto = await getUtils(cryptoUtils);
    const generationTime = new Date();
    const expirationTime = addYears(generationTime, 1);

    const accessToken = crypto.createHash(
      `${clientId}_${generationTime}_accessToken`
    );

    await prisma.store.update({
      where: {
        id: store.id,
      },
      data: {
        pos: {
          upsert: {
            set: null,
            update: {
              posData: {
                upsert: {
                  set: null,
                  update: {
                    accessToken,
                    expiresAt: expirationTime,
                  },
                },
              },
            },
          },
        },
      },
    });

    return {
      statusCode: '200',
      body: JSON.stringify({
        success: true,
        accessToken,
        expiration: expirationTime,
      }),
    };
  } catch (error) {
    console.error(
      'Refreshing store access token failed with an error: ',
      error.message
    );

    if (error instanceof ZodError) {
      return {
        statusCode: '400',
        body: JSON.stringify({
          message:
            'Invalid or missing params: "client_id", "client_secret", "code", "grant_type"',
        }),
      };
    }

    return {
      statusCode: '500',
    };
  }
};
