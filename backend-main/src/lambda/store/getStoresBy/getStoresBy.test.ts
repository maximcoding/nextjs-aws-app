import {
  PrismaClient,
  clearAll,
  getClient,
  clear,
  PosStatus,
} from '@utils/prisma';
import { Context } from 'aws-lambda';
import ObjectID from 'bson-objectid';
import { handler as getStoresBy } from '.';

describe('getStoresBy', () => {
  let prisma: PrismaClient;
  const context = {} as Context;
  const callback = jest.fn();

  beforeAll(async () => {
    prisma = await getClient();

    await clearAll(prisma);
  });

  beforeEach(async () => {
    jest.clearAllMocks();

    await clear('Store', prisma);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('returns all stores', async () => {
    // given
    const stores = await prisma.$transaction([
      prisma.store.create({
        data: {
          currency: 'USD',
          groupId: new ObjectID().toHexString(),
        },
      }),
      prisma.store.create({
        data: {
          currency: 'USD',
          groupId: new ObjectID().toHexString(),
        },
      }),
      prisma.store.create({
        data: {
          currency: 'USD',
          groupId: new ObjectID().toHexString(),
        },
      }),
    ]);

    // when
    const result = await getStoresBy(
      {
        arguments: {
          paginate: true,
        },
      },
      context,
      callback,
      prisma
    );

    // then
    expect(result?.elements.length).toEqual(3);
    expect(result?.elements).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: stores[0].id,
        }),
        expect.objectContaining({
          id: stores[1].id,
        }),
        expect.objectContaining({
          id: stores[2].id,
        }),
      ])
    );
  });

  it('returns stores by group', async () => {
    const correctStore1 = new ObjectID().toHexString();
    const correctStore2 = new ObjectID().toHexString();

    const correctStore3 = new ObjectID().toHexString();
    const incorrectStore1 = new ObjectID().toHexString();
    const incorrectStore2 = new ObjectID().toHexString();

    const correctGroupId = new ObjectID().toHexString();
    const incorrectGroupId = new ObjectID().toHexString();

    // given
    await prisma.store.createMany({
      data: [
        {
          id: correctStore1,
          groupId: correctGroupId,
          currency: 'USD',
        },
        {
          id: incorrectStore1,
          groupId: incorrectGroupId,
          currency: 'USD',
        },
        {
          id: correctStore2,
          groupId: correctGroupId,
          currency: 'USD',
        },
        {
          id: incorrectStore2,
          groupId: incorrectGroupId,
          currency: 'USD',
        },
        {
          id: correctStore3,
          groupId: correctGroupId,
          currency: 'USD',
        },
      ],
    });

    // when
    const result = await getStoresBy(
      {
        arguments: {
          groupId: correctGroupId,
        },
      },
      context,
      callback,
      prisma
    );

    // then
    expect(result?.elements.length).toEqual(3);
    expect(result?.elements).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: correctStore1,
        }),
        expect.objectContaining({
          id: correctStore2,
        }),
        expect.objectContaining({
          id: correctStore3,
        }),
      ])
    );
  });

  it('returns paginaton', async () => {
    // given
    const stores = await prisma.$transaction([
      prisma.store.create({
        data: {
          currency: 'USD',
          groupId: new ObjectID().toHexString(),
        },
      }),
      prisma.store.create({
        data: {
          currency: 'USD',
          groupId: new ObjectID().toHexString(),
        },
      }),
      prisma.store.create({
        data: {
          currency: 'USD',
          groupId: new ObjectID().toHexString(),
        },
      }),
    ]);

    // when
    const result = await getStoresBy(
      {
        arguments: {
          paginate: true,
          limit: 2,
        },
      },
      context,
      callback,
      prisma
    );

    // then
    expect(result?.elements).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: stores[0].id,
        }),
        expect.objectContaining({
          id: stores[1].id,
        }),
      ])
    );
    expect(result?.elements.length).toEqual(2);
    expect(result?.cursor).toEqual(stores[1].id);
    expect(result?.limit).toEqual(2);
  });

  describe('audienceUpdateDate', () => {
    it('should return stores that contain outdated audiences', async () => {
      // given
      const outdatedStoreId = new ObjectID().toHexString();
      const updatedStoreId = new ObjectID().toHexString();
      await prisma.store.createMany({
        data: [
          {
            id: outdatedStoreId,
            groupId: new ObjectID().toHexString(),
            currency: 'USD',
          },
          {
            id: updatedStoreId,
            groupId: new ObjectID().toHexString(),
            currency: 'USD',
          },
        ],
      });

      await prisma.storeAudience.createMany({
        data: [
          {
            name: 'audienceToUpdate',
            storeId: outdatedStoreId,
            audienceUpdatedAt: new Date('2022-12-17'),
          },
          {
            name: 'audienceToUpdate',
            storeId: updatedStoreId,
            audienceUpdatedAt: new Date('2022-12-19'),
          },
        ],
      });

      // when
      const result = await getStoresBy(
        {
          arguments: {
            audienceUpdateDate: new Date('2022-12-18').toISOString(),
          },
        },
        context,
        callback,
        prisma
      );

      // then
      expect(result?.elements).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            id: outdatedStoreId,
          }),
        ])
      );

      expect(result?.elements).toEqual(
        expect.not.arrayContaining([
          expect.objectContaining({
            id: updatedStoreId,
          }),
        ])
      );
    });

    it('should return stores that contain audiences never updated before', async () => {
      // given
      const nullUpdateStoreId = new ObjectID().toHexString();
      const unsetUpdatedStoreId = new ObjectID().toHexString();
      await prisma.store.createMany({
        data: [
          {
            id: nullUpdateStoreId,
            groupId: new ObjectID().toHexString(),
            currency: 'USD',
          },
          {
            id: unsetUpdatedStoreId,
            groupId: new ObjectID().toHexString(),
            currency: 'USD',
          },
        ],
      });

      await prisma.storeAudience.createMany({
        data: [
          {
            name: 'audienceToUpdate',
            storeId: nullUpdateStoreId,
            audienceUpdatedAt: null,
          },
          {
            name: 'audienceToUpdate',
            storeId: unsetUpdatedStoreId,
          },
        ],
      });

      // when
      const result = await getStoresBy(
        {
          arguments: {
            audienceUpdateDate: new Date('2022-12-18').toISOString(),
          },
        },
        context,
        callback,
        prisma
      );

      // then
      expect(result?.elements).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            id: nullUpdateStoreId,
          }),
          expect.objectContaining({
            id: unsetUpdatedStoreId,
          }),
        ])
      );
    });
  });

  describe('posType', () => {
    const prepareStores = async (posTypes: string[]) => {
      const storesIds: string[] = [];

      await prisma.store.createMany({
        data: posTypes.map((posType) => {
          const storeId = new ObjectID().toHexString();

          storesIds.push(storeId);

          return {
            id: storeId,
            groupId: new ObjectID().toHexString(),
            currency: 'USD',
            pos: {
              type: posType,
              status: PosStatus.active,
            },
          };
        }),
      });

      return storesIds;
    };

    it('returns stores', async () => {
      // given
      const [storeId1, , , storeId4] = await prepareStores([
        'square',
        'toast',
        'clover',
        'square',
      ]);

      // when
      const result = await getStoresBy(
        {
          arguments: {
            posType: 'square',
          },
        },
        context,
        callback,
        prisma
      );

      // then
      expect(result?.elements).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            id: storeId1,
          }),
          expect.objectContaining({
            id: storeId4,
          }),
        ])
      );
    });

    it('returns empty list when stores with given pos type not found', async () => {
      // given
      await prepareStores(['square', 'toast', 'clover', 'square']);

      // when
      const result = await getStoresBy(
        {
          arguments: {
            posType: 'some-other',
          },
        },
        context,
        callback,
        prisma
      );

      // then
      expect(result?.elements).toEqual([]);
    });

    it('returns paginated result', async () => {
      // given
      const [storeId1, storeId2] = await prepareStores([
        'square',
        'square',
        'square',
        'square',
      ]);

      // when
      const result = await getStoresBy(
        {
          arguments: {
            posType: 'square',
            paginate: true,
            limit: '2',
          },
        },
        context,
        callback,
        prisma
      );

      // then
      expect(result?.elements.length).toEqual(2);
      expect(result?.elements).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            id: storeId1,
          }),
          expect.objectContaining({
            id: storeId2,
          }),
        ])
      );
    });

    it('returns next batch of stores', async () => {
      // given
      const [, , storeId3, storeId4] = await prepareStores([
        'square',
        'square',
        'square',
        'square',
      ]);

      const firstBatch = await getStoresBy(
        {
          arguments: {
            posType: 'square',
            paginate: true,
            limit: '2',
          },
        },
        context,
        callback,
        prisma
      );

      // when
      const result = await getStoresBy(
        {
          arguments: {
            posType: 'square',
            paginate: true,
            limit: '2',
            cursor: firstBatch?.cursor,
          },
        },
        context,
        callback,
        prisma
      );

      // then
      expect(result?.elements.length).toEqual(2);
      expect(result?.elements).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            id: storeId3,
          }),
          expect.objectContaining({
            id: storeId4,
          }),
        ])
      );
    });

    it('does not return cursor when all stores returned', async () => {
      // given
      const [storeId1, storeId2, , storeId4] = await prepareStores([
        'square',
        'square',
        'toast',
        'square',
      ]);

      // when
      const result = await getStoresBy(
        {
          arguments: {
            posType: 'square',
            paginate: true,
            limit: '4',
          },
        },
        context,
        callback,
        prisma
      );

      // then
      expect(result?.elements.length).toEqual(3);
      expect(result?.elements).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            id: storeId1,
          }),
          expect.objectContaining({
            id: storeId2,
          }),
          expect.objectContaining({
            id: storeId4,
          }),
        ])
      );
    });
  });

  it('returns stores that were not deleted', async () => {
    // given
    const stores = await prisma.$transaction([
      prisma.store.create({
        data: {
          currency: 'USD',
          groupId: new ObjectID().toHexString(),
          deleted: false,
        },
      }),
      prisma.store.create({
        data: {
          currency: 'USD',
          groupId: new ObjectID().toHexString(),
          deleted: true,
        },
      }),
      prisma.store.create({
        data: {
          currency: 'USD',
          groupId: new ObjectID().toHexString(),
          deleted: false,
        },
      }),
    ]);

    // when
    const result = await getStoresBy(
      {
        arguments: {
          paginate: true,
        },
      },
      context,
      callback,
      prisma
    );

    // then
    expect(result?.elements.length).toEqual(2);
    expect(result?.elements).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: stores[0].id,
        }),
        expect.objectContaining({
          id: stores[2].id,
        }),
      ])
    );
  });

  it('returns stores by manually connected flag', async () => {
    // given
    const stores = await prisma.$transaction([
      prisma.store.create({
        data: {
          currency: 'USD',
          groupId: new ObjectID().toHexString(),
          pos: {
            set: {
              status: 'active',
              isManuallyConnected: false,
              type: 'square',
            },
          },
        },
      }),
      prisma.store.create({
        data: {
          currency: 'USD',
          groupId: new ObjectID().toHexString(),
          pos: {
            set: {
              status: 'active',
              isManuallyConnected: true,
              type: 'some-random-pos',
            },
          },
        },
      }),
      prisma.store.create({
        data: {
          currency: 'USD',
          groupId: new ObjectID().toHexString(),
          pos: {
            set: {
              status: 'active',
              isManuallyConnected: false,
              type: 'clover',
            },
          },
        },
      }),
    ]);

    // when
    const result = await getStoresBy(
      {
        arguments: {
          paginate: true,
          isManuallyConnected: false,
        },
      },
      context,
      callback,
      prisma
    );

    // then
    expect(result?.elements.length).toEqual(2);
    expect(result?.elements).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: stores[0].id,
        }),
        expect.objectContaining({
          id: stores[2].id,
        }),
      ])
    );
  });

  it('returns stores by multiple pos filters', async () => {
    // given
    const stores = await prisma.$transaction([
      prisma.store.create({
        data: {
          currency: 'USD',
          groupId: new ObjectID().toHexString(),
          pos: {
            set: {
              status: 'active',
              isManuallyConnected: false,
              type: 'square',
            },
          },
        },
      }),
      prisma.store.create({
        data: {
          currency: 'USD',
          groupId: new ObjectID().toHexString(),
          pos: {
            set: {
              status: 'active',
              isManuallyConnected: true,
              type: 'square',
            },
          },
        },
      }),
      prisma.store.create({
        data: {
          currency: 'USD',
          groupId: new ObjectID().toHexString(),
          pos: {
            set: {
              status: 'active',
              isManuallyConnected: false,
              type: 'clover',
            },
          },
        },
      }),
    ]);

    // when
    const result = await getStoresBy(
      {
        arguments: {
          paginate: true,
          isManuallyConnected: false,
          posType: 'square',
        },
      },
      context,
      callback,
      prisma
    );

    // then
    expect(result?.elements.length).toEqual(1);
    expect(result?.elements).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: stores[0].id,
        }),
      ])
    );
  });
});
