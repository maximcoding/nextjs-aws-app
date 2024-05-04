import { GetStoreDataProps } from './types';

const getStoreData = async ({ storeId, prisma }: GetStoreDataProps) => {
  const store = await prisma.store.findUnique({
    where: {
      id: storeId,
    },
  });

  if (!store) {
    throw new Error(`Missing store for provided ID: ${storeId}`);
  }

  const posType = store.pos?.type;

  if (!posType) {
    throw new Error(`Store with ID ${storeId} is missing POS type`);
  }

  const address = store.address;

  if (!address) {
    throw new Error(`Store with ID ${storeId} is missing address`);
  }

  return {
    posType,
    address,
    currency: store.currency,
  };
};

export default getStoreData;
