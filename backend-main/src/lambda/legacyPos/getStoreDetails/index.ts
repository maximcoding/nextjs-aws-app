import { Callback, Context } from 'aws-lambda';
import { ZodError } from 'zod';
import { PrismaClient, getClient as getPrismaClient } from '@utils/prisma';
import {
  GetStoreDetailsQueryParams,
  GetStoreDetailsQueryParamsSchema,
} from '../validators';
import { fromDBStoreToLegacyPosStoreDetails } from '../mappers';

type GetStoreDetailsEvent = {
  queryStringParameters?: GetStoreDetailsQueryParams;
};

export const handler = async (
  event: GetStoreDetailsEvent,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
) => {
  console.log(JSON.stringify({ event, context }));

  try {
    const { access_token: accessToken } =
      GetStoreDetailsQueryParamsSchema.parse(event.queryStringParameters);

    const prisma = await getPrismaClient(prismaClient);

    const store = await prisma.store.findFirst({
      where: {
        pos: {
          is: {
            posData: {
              is: {
                accessToken,
              },
            },
          },
        },
      },
    });

    if (!store) {
      return {
        statusCode: 403,
        body: JSON.stringify({ message: 'Invalid access token' }),
      };
    }

    return {
      statusCode: 200,
      body: JSON.stringify(fromDBStoreToLegacyPosStoreDetails(store)),
    };
  } catch (error) {
    console.error(
      'Getting POS Legacy store details failed with an error: ',
      error.message
    );

    if (error instanceof ZodError) {
      return {
        statusCode: 400,
        body: JSON.stringify({
          message: 'Invalid or missing parameters',
        }),
      };
    }

    return {
      statusCode: 500,
      body: JSON.stringify({ success: false }),
    };
  }
};
