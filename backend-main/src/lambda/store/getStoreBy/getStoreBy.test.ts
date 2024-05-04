import { Context } from 'aws-lambda';
import ObjectID from 'bson-objectid';
import { getClient, PrismaClient, PosStatus } from '@utils/prisma';
import { handler as getStoreBy } from './';

describe('getStoreBy', () => {
  const callback = jest.fn();
  const context = {} as Context;
  let prisma: PrismaClient;

  beforeAll(async () => {
    prisma = await getClient();
  });

  afterAll(async () => {
    await prisma.$disconnect();
    jest.clearAllMocks();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns story by merchant id', async () => {
    // given
    const merchantId = `merchant-id-${Math.random()}`;

    await prisma.store.create({
      data: {
        groupId: new ObjectID().toHexString(),
        currency: 'USD',
        pos: {
          type: 'square',
          status: PosStatus.active,
          posData: {
            merchantId: `some-id-${Math.random()}`,
          },
        },
      },
    });

    const store = await prisma.store.create({
      data: {
        currency: 'USD',
        groupId: new ObjectID().toHexString(),
        pos: {
          type: 'square',
          status: PosStatus.active,
          posData: {
            merchantId,
          },
        },
      },
    });

    const event = {
      arguments: {
        merchantId,
      },
    };

    // when
    const result = await getStoreBy(event, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.objectContaining({
        id: store.id,
      })
    );
  });

  it('returns store by merchant id and pos type', async () => {
    // given
    const merchantId = `merchant-id-${Math.random()}`;

    await prisma.store.create({
      data: {
        currency: 'USD',
        groupId: new ObjectID().toHexString(),
        pos: {
          type: 'square',
          status: PosStatus.active,
          posData: {
            merchantId,
          },
        },
      },
    });

    const store = await prisma.store.create({
      data: {
        currency: 'USD',
        groupId: new ObjectID().toHexString(),
        pos: {
          type: 'clover',
          status: PosStatus.active,
          posData: {
            merchantId,
          },
        },
      },
    });

    const event = {
      arguments: {
        merchantId,
        posType: 'clover',
      },
    };

    // when
    const result = await getStoreBy(event, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.objectContaining({
        id: store.id,
      })
    );
  });
});
