import { PrismaClient } from '../';

const original = jest.requireActual('../');

const clear = (
  collectionName: string,
  client: PrismaClient
): Promise<unknown> => {
  return client.$runCommandRaw({
    delete: collectionName,
    deletes: [{ q: {}, limit: 0 }],
    writeConcern: { w: 'majority', wtimeout: 15000 },
  });
};

const clearAll = (client: PrismaClient): Promise<unknown> => {
  const collections: string[] = [
    'Consumer',
    'Order',
    'Ad',
    'AdSet',
    'SharedAudience',
    'StoreAudience',
    'Campaign',
    'Store',
    'Content',
    'Group',
    'CsrpCode',
    'User',
  ];

  return Promise.all(
    collections.map((collectionName) => clear(collectionName, client))
  );
};

module.exports = {
  ...original,
  clear,
  clearAll,
};
