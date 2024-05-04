import { Callback, Context } from 'aws-lambda';
import { PrismaClient, getClient as getPrismaClient } from '@utils/prisma';
import {
  UpdateStoreDetailsQueryParams,
  UpdateStoreDetailsQueryParamsSchema,
  UpdateStoreDetailsSchema,
} from '../validators';
import { ZodError } from 'zod';
import { fromUpdateStoreDetailsBodyToUpdateQuery } from '../mappers';

type UpdateStoreDetailsEvent = {
  body?: string;
  queryStringParameters?: UpdateStoreDetailsQueryParams;
};

export const handler = async (
  event: UpdateStoreDetailsEvent,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
) => {
  console.log(JSON.stringify({ event, context }));

  try {
    const { access_token: accessToken } =
      UpdateStoreDetailsQueryParamsSchema.parse(event.queryStringParameters);
    const body = UpdateStoreDetailsSchema.parse(JSON.parse(event.body || '{}'));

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

    const updateData = fromUpdateStoreDetailsBodyToUpdateQuery(body);

    await prisma.store.update({
      where: {
        id: store.id,
      },
      data: {
        name: updateData.name,
        phoneNumber: updateData.phoneNumber,
        address: {
          ...store.address,
          ...updateData.address,
        },
      },
    });

    return {
      statusCode: 200,
      body: JSON.stringify({ success: true }),
    };
  } catch (error) {
    console.error(
      'Updated POS Legacy store details failed with an error: ',
      error.message
    );

    if (error instanceof ZodError) {
      return {
        statusCode: 400,
        body: JSON.stringify({
          message: 'Invalid or missing parameters | body',
        }),
      };
    }

    return {
      statusCode: 500,
      body: JSON.stringify({ success: false }),
    };
  }
};
