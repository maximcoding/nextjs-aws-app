import { PrismaClient, getClient, clearAll, clear } from '@utils/prisma';
import { Context } from 'aws-lambda';
import ObjectID from 'bson-objectid';
import { handler as getStores } from '.';

describe('getStores', () => {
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

  afterEach(async () => {
    await prisma.$transaction([prisma.store.deleteMany()]);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('returns all stores for group ID', async () => {
    // given
    const groupId = new ObjectID().toHexString();

    const stores = await prisma.$transaction([
      prisma.store.create({
        data: {
          currency: 'USD',
          groupId,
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
          groupId,
        },
      }),
    ]);

    // when
    const result = await getStores(
      {
        arguments: {
          groupId,
        },
        identity: {
          claims: {
            sub: 'something',
          },
        },
      },
      context,
      callback,
      prisma
    );

    // then
    expect(result?.length).toEqual(2);
    expect(result).toEqual(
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

  it('skips deleted stores using delete middleware', async () => {
    // given
    const groupId = new ObjectID().toHexString();

    const stores = await prisma.$transaction([
      prisma.store.create({
        data: {
          currency: 'USD',
          groupId,
        },
      }),
      prisma.store.create({
        data: {
          currency: 'USD',
          groupId,
          deleted: true,
        },
      }),
      prisma.store.create({
        data: {
          currency: 'USD',
          groupId,
        },
      }),
    ]);

    // when
    const result = await getStores(
      {
        arguments: {
          groupId,
        },
        identity: {
          claims: {
            sub: 'something',
          },
        },
      },
      context,
      callback,
      prisma
    );

    // then
    expect(result?.length).toEqual(2);
    expect(result).toEqual(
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
});
