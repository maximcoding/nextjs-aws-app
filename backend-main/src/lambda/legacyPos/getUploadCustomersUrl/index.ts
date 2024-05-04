import { ZodError } from 'zod';
import { Callback, Context } from 'aws-lambda';
import { getS3Client } from '@utils/s3-client';
import { PrismaClient, getClient as getPrismaClient } from '@utils/prisma';
import {
  GetUploadCustomersUrlQueryParams,
  GetUploadCustomersUrlQueryParamsSchema,
} from '../validators';

type GetUploadCustomersUrlEvent = {
  queryStringParameters?: GetUploadCustomersUrlQueryParams;
};

export const handler = async (
  event: GetUploadCustomersUrlEvent,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
) => {
  console.log(JSON.stringify({ event, context }));

  try {
    const { access_token: accessToken } =
      GetUploadCustomersUrlQueryParamsSchema.parse(event.queryStringParameters);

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

    const s3Client = getS3Client();

    const fileName = `${store.id}/customers_${Date.now()}.json`;

    const preSignedUrl = await s3Client.getPreSignedUrl(fileName);

    return {
      statusCode: 200,
      body: JSON.stringify({ success: true, uploadUrl: preSignedUrl }),
    };
  } catch (error) {
    console.error(
      'Getting upload customers URL failed with an error: ',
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
