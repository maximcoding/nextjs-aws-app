import { Context } from 'aws-lambda';
import ObjectID from 'bson-objectid';
import { PrismaClient, getClient } from '@utils/prisma';
import { GetStoreEvent, handler as getStore } from './';

describe('getStore()', () => {
  let prismaClient: PrismaClient;

  const context = {} as Context;

  const callback = jest.fn();

  beforeAll(async () => {
    prismaClient = await getClient();
  });

  beforeEach(() => jest.resetAllMocks());

  afterAll(() => prismaClient.$disconnect());

  it('should return store', async () => {
    // given
    const store = await prismaClient.store.create({
      data: {
        currency: 'USD',
        group: {
          create: {
            ownerId: new ObjectID().toHexString(),
          },
        },
      },
    });

    const event = {
      arguments: {
        id: store.id,
      },
    };

    // when
    const result = await getStore(event, context, callback, prismaClient);

    // then
    expect(result).toEqual(
      expect.objectContaining({
        id: store.id,
      })
    );
  });

  it('should throw an error, if store was not found', async () => {
    // given

    const event = {
      arguments: {
        id: new ObjectID().toHexString(),
      },
    };

    // when
    await getStore(event, context, callback, prismaClient);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('STORE_NOT_FOUND'),
      }),
      expect.anything()
    );
  });

  it('should throw an error, if store id was missing in the payload', async () => {
    // given
    // when
    await getStore({} as GetStoreEvent, context, callback, prismaClient);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Missing parameters'),
      }),
      expect.anything()
    );
  });
});
