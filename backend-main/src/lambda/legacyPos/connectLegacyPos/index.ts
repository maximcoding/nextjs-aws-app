import { Callback, Context } from 'aws-lambda';
import isAfter from 'date-fns/isAfter';
import {
  getClient,
  PosIntegrationTokenStatus,
  PrismaClient,
} from '@utils/prisma';
import { ErrorCode } from '@utils/errors';
import { GraphQLEvent } from '../../types';
import { ConnectLegacyPosDto, ConnectLegacyPosSchema } from '../validators';

type ConnectLegacyPosEvent = GraphQLEvent<ConnectLegacyPosDto>;

export const handler = async (
  event: ConnectLegacyPosEvent,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<{ token: string } | void> => {
  console.log(JSON.stringify({ event, context }));

  try {
    const { token, clientId, greenInvoices, groupId, storeId } =
      ConnectLegacyPosSchema.parse(event?.arguments);

    const prisma = await getClient(prismaClient);

    const integrationToken = await prisma.posIntegrationToken.findFirst({
      where: {
        token,
        clientId,
      },
    });

    if (!integrationToken) {
      throw new Error(ErrorCode.LEGACY_POS_INTEGRATION_TOKEN_NOT_FOUND);
    }

    if (
      integrationToken.status === PosIntegrationTokenStatus.cancelled ||
      isAfter(new Date(), new Date(integrationToken.expiration))
    ) {
      throw new Error(ErrorCode.LEGACY_POS_INTEGRATION_TOKEN_EXPIRED);
    }

    if (integrationToken.status === PosIntegrationTokenStatus.finished) {
      throw new Error(ErrorCode.LEGACY_POS_INTEGRATION_ALREADY_FINISHED);
    }

    await prisma.posIntegrationToken.update({
      where: {
        id: integrationToken.id,
      },
      data: {
        status: PosIntegrationTokenStatus.finished,
        greenInvoices,
        groupId,
        storeId,
      },
    });

    return { token };
  } catch (error) {
    console.error(
      'Connecting legacy POS failed with an error: ',
      error.message
    );
    callback(error, null);
  }
};
