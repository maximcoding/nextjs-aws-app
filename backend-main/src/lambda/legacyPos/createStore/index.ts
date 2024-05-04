import { Callback, Context } from 'aws-lambda';
import { ZodError } from 'zod';
import addYears from 'date-fns/addYears';
import { getClient as getSsmClient, SsmProvider } from '@utils/ssm-provider';
import { getS3Client, S3Client } from '@utils/s3-client';
import {
  PrismaClient,
  getClient as getPrismaClient,
  PosIntegrationTokenStatus,
  PosStatus,
} from '@utils/prisma';
import { CryptoUtils, getUtils } from '/opt/nodejs/cryptoUtils';
import { CreateStore, CreateStoreSchema } from '../validators';
import { DEFAULT_CURRENCY } from '../../../constants';

type CreateStoreEvent = {
  arguments: CreateStore;
};

export const handler = async (
  event: CreateStoreEvent,
  context: Context,
  callback: Callback,
  s3Client?: S3Client,
  ssmProvider?: SsmProvider,
  cryptoUtils?: CryptoUtils,
  prismaClient?: PrismaClient
) => {
  console.log(JSON.stringify({ event, context }));

  try {
    const { clientId, clientSecret, integrationToken } =
      CreateStoreSchema.parse(event.arguments);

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
        store: null,
        result: {
          statusCode: 403,
        },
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
        store: null,
        result: {
          statusCode: 403,
        },
      };
    }

    const prisma = await getPrismaClient(prismaClient);

    const integrationTokenDB = await prisma.posIntegrationToken.findFirst({
      where: {
        token: integrationToken,
        clientId,
      },
    });

    if (!integrationTokenDB) {
      return {
        store: null,
        result: {
          statusCode: 404,
          body: JSON.stringify({ message: 'Invalid "integration_token"' }),
        },
      };
    }

    // Check if integration token is finished and if token was not exchanged previously
    if (integrationTokenDB.status !== PosIntegrationTokenStatus.finished) {
      return {
        store: null,
        result: {
          statusCode: 400,
          body: JSON.stringify({
            message:
              integrationTokenDB.status === PosIntegrationTokenStatus.pending
                ? 'Integration still not finished'
                : 'Integration cancelled',
          }),
        },
      };
    }

    if (integrationTokenDB.tokenExchanged) {
      return {
        store: null,
        result: {
          statusCode: 410,
          body: JSON.stringify({
            message:
              'Integration token already used to exchange for access token',
          }),
        },
      };
    }

    if (!integrationTokenDB.groupId && !integrationTokenDB.storeId) {
      return {
        store: null,
        result: {
          statusCode: 400,
          body: JSON.stringify({
            message: 'Integration missing group or store ID',
          }),
        },
      };
    }

    const crypto = await getUtils(cryptoUtils);

    const generationTime = new Date();
    const expirationTime = addYears(generationTime, 1);

    const accessToken = crypto.createHash(
      `${clientId}_${generationTime}_accessToken`
    );
    const refreshToken = crypto.createHash(
      `${clientId}_${generationTime}_refreshToken`
    );

    const storeCurrency =
      legacyIntegrationByClientId.defaultCurrency || DEFAULT_CURRENCY;

    let store;

    if (integrationTokenDB.storeId) {
      const storeToUpdate = await prisma.store.findFirst({
        where: {
          id: integrationTokenDB.storeId,
          pos: {
            is: {
              isManuallyConnected: true,
            },
          },
        },
      });

      if (!storeToUpdate) {
        return {
          store: null,
          statusCode: 400,
          body: JSON.stringify({ message: 'Invalid store to update' }),
        };
      }

      store = await prisma.store.update({
        where: {
          id: storeToUpdate.id,
        },
        data: {
          currency: storeCurrency,
          pos: {
            status: PosStatus.active,
            type: legacyIntegrationByClientId.type,
            isManuallyConnected: false,
            posData: {
              accessToken,
              refreshToken,
              expiresAt: expirationTime,
              greenInvoices: integrationTokenDB.greenInvoices,
            },
          },
        },
      });
    } else if (integrationTokenDB.groupId) {
      store = await prisma.store.create({
        data: {
          groupId: integrationTokenDB.groupId,
          currency: storeCurrency,
          pos: {
            status: PosStatus.active,
            type: legacyIntegrationByClientId.type,
            posData: {
              accessToken,
              refreshToken,
              expiresAt: expirationTime,
              greenInvoices: integrationTokenDB.greenInvoices,
            },
          },
        },
      });
    }

    // Update integration token exchanged token flag
    await prisma.posIntegrationToken.update({
      where: {
        id: integrationTokenDB.id,
      },
      data: {
        tokenExchanged: true,
      },
    });

    // Return tokens
    return {
      store,
      result: {
        statusCode: 200,
        body: JSON.stringify({
          success: true,
          accessToken,
          refreshToken,
          expiration: expirationTime,
        }),
      },
    };
  } catch (error) {
    if (error instanceof ZodError) {
      return {
        store: null,
        result: {
          statusCode: 400,
          body: JSON.stringify({
            message:
              'Invalid or missing params: "client_id", "client_secret", "integration_token"',
          }),
        },
      };
    }

    console.error(
      'Creating store for legacy POS connection failed with an error: ',
      error.message
    );

    return {
      store: null,
      result: {
        statusCode: 500,
      },
    };
  }
};
