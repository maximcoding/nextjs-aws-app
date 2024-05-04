import { PrismaClient } from '@utils/prisma';
import { CreateOrderWithConsumer, RelatedConsumer } from './types';

export default async (
  createOrders: Array<CreateOrderWithConsumer>,
  prisma: PrismaClient
): Promise<Array<RelatedConsumer>> => {
  const consumersRemoteIdsAndPosType = createOrders
    .map(({ consumerRemoteId, posType }) => ({ consumerRemoteId, posType }))
    .filter(
      (entry): entry is { consumerRemoteId: string; posType: string } =>
        Boolean(entry) &&
        Boolean(entry.consumerRemoteId) &&
        Boolean(entry.posType)
    );

  // fetch consumers with the remote id and type that are inside orders
  const relatedConsumers = await prisma.consumer.findMany({
    where: {
      OR: consumersRemoteIdsAndPosType.map((consumerData) => ({
        importData: {
          some: {
            AND: [
              { remoteId: consumerData.consumerRemoteId },
              { posType: consumerData.posType },
            ],
          },
        },
      })),
    },
  });

  // consumers can have multiple import data, we need to identify which one exactly is used
  // I couldn't find a better code representation
  return relatedConsumers.map((consumer) => {
    const foundConsumer = consumer.importData.find((importDataEntry) =>
      consumersRemoteIdsAndPosType.find(
        ({ consumerRemoteId, posType }) =>
          consumerRemoteId === importDataEntry.remoteId &&
          posType === importDataEntry.posType
      )
    );
    return {
      consumerId: consumer.id,
      consumerRemoteId: foundConsumer?.remoteId,
      posType: foundConsumer?.posType,
    };
  });
};
