import { Context } from 'aws-lambda';
import ObjectID from 'bson-objectid';
import { PrismaClient, getClient } from '@utils/prisma';
import { handler as getStoreAudience, GetStoreAudienceEvent } from '.';

describe('saveShareAudience', () => {
  let prisma: PrismaClient;

  const context = {} as Context;

  const callback = jest.fn();

  beforeAll(async () => {
    prisma = await getClient();

    await prisma.storeAudience.deleteMany();
  });

  afterEach(async () => {
    jest.resetAllMocks();
    await prisma.storeAudience.deleteMany();
  });

  afterAll(() => prisma.$disconnect());

  it('should return state audience for store', async () => {
    // given
    const store = await prisma.store.create({
      data: {
        currency: 'USD',
        groupId: new ObjectID().toHexString(),
      },
    });
    const storeAudience = await prisma.storeAudience.create({
      data: {
        name: 'Store audience',
        storeId: store.id,
      },
    });

    const event = {
      arguments: {
        storeId: store.id,
      },
    };

    // when
    const result = await getStoreAudience(event, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.objectContaining({
        id: storeAudience.id,
      })
    );
  });

  it('should return null, if audience does not exists', async () => {
    // given
    const event = {
      arguments: {
        storeId: new ObjectID().toHexString(),
      },
    };

    // when
    const result = await getStoreAudience(event, context, callback, prisma);

    // then
    expect(result).toEqual(null);
  });

  it('should throw an error, if store id is missing in the payload', async () => {
    // given
    // when
    await getStoreAudience(
      {} as GetStoreAudienceEvent,
      context,
      callback,
      prisma
    );

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Missing store id parameter'),
      }),
      expect.anything()
    );
  });
});
