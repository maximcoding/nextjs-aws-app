import { PrismaClient } from '@utils/prisma';
import { StoreData } from './types';

export default async (
  prisma: PrismaClient,
  storeId: string
): Promise<StoreData> => {
  const store = await prisma.store.findUnique({
    where: {
      id: storeId,
    },
  });

  console.log('Store: ', JSON.stringify(store));

  if (!store) {
    throw new Error('Store not found');
  }

  const longLivedAccessToken = store.pos?.posData?.accessToken;

  if (!longLivedAccessToken) {
    throw new Error('Missing access token');
  }

  const storeLocation = store.address;

  if (!storeLocation) {
    throw new Error('Missing store location');
  }

  return {
    longLivedAccessToken,
    address: storeLocation,
    currency: store.currency,
  };
};
