import { Callback, Context } from 'aws-lambda';
import { S3Client, getS3Client } from '@utils/s3-client';
import { ZodError } from 'zod';
import isAfter from 'date-fns/isAfter';
import { SsmProvider, getClient as getSsmClient } from '@utils/ssm-provider';
import {
  PrismaClient,
  getClient as getPrismaClient,
  PosIntegrationTokenStatus,
} from '@utils/prisma';
import {
  GetIntegrationTokenStatusQueryParams,
  GetIntegrationTokenStatusQueryParamsSchema,
} from '../validators';

type GetIntegrationTokenStatusEvent = {
  queryStringParameters?: GetIntegrationTokenStatusQueryParams;
};

export const handler = async (
  event: GetIntegrationTokenStatusEvent,
  context: Context,
  callback: Callback,
  s3Client?: S3Client,
  ssmProvider?: SsmProvider,
  prismaClient?: PrismaClient
) => {
  console.log(JSON.stringify({ event, context }));

  try {
    const {
      client_id: clientId,
      client_secret: clientSecret,
      integration_token: integrationToken,
    } = GetIntegrationTokenStatusQueryParamsSchema.parse(
      event.queryStringParameters
    );

    // TODO: Think about removing duplicated code used for verifying legacy configuration and secrets
    // maybe add an auth lambda to API Gateway?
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

    const prisma = await getPrismaClient(prismaClient);

    const result = await prisma.posIntegrationToken.findFirst({
      where: {
        token: integrationToken,
        clientId,
      },
    });

    if (!result) {
      return {
        statusCode: '404',
        body: JSON.stringify({ message: 'Invalid "integration_token"' }),
      };
    }

    if (
      result.status === PosIntegrationTokenStatus.pending &&
      isAfter(new Date(), new Date(result.expiration))
    ) {
      const expiredIntegrationToken = await prisma.posIntegrationToken.update({
        where: {
          id: result.id,
        },
        data: {
          status: PosIntegrationTokenStatus.cancelled,
        },
      });

      return {
        statusCode: '200',
        body: JSON.stringify({ status: expiredIntegrationToken.status }),
      };
    }

    return {
      statusCode: '200',
      body: JSON.stringify({ status: result.status, success: true }),
    };
  } catch (error) {
    if (error instanceof ZodError) {
      return {
        statusCode: '400',
        body: JSON.stringify({
          message:
            'Invalid or missing params: "client_id", "client_secret", "integration_token"',
        }),
      };
    }

    console.error(
      'Getting integration token status failed with an error: ',
      error.message
    );

    return {
      statusCode: '500',
    };
  }
};
