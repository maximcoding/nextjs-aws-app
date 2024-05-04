import { getClient, PosStatus, PrismaClient } from '@utils/prisma';
import { Context } from 'aws-lambda';
import ObjectID from 'bson-objectid';
import { handler as updatePos } from './';

describe('updatePos', () => {
  let prismaClient: PrismaClient;
  const context = {} as Context;
  const callback = jest.fn();

  beforeAll(async () => {
    prismaClient = await getClient();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  afterAll(() => prismaClient.$disconnect());

  it('updates POS data and returns updated store', async () => {
    // given
    const store = await prismaClient.store.create({
      data: {
        currency: 'USD',
        groupId: new ObjectID().toHexString(),
        pos: {
          type: 'square',
          status: PosStatus.active,
          posData: {
            accessToken: 'access-token',
          },
        },
      },
    });

    const event = {
      arguments: {
        storeId: store.id,
        posData: {
          accessToken: 'updated-access-token',
        },
      },
    };

    // when
    const result = await updatePos(event, context, callback, prismaClient);

    // then
    expect(result).toEqual(
      expect.objectContaining({
        id: store.id,
        pos: expect.objectContaining({
          type: 'square',
          posData: expect.objectContaining({
            accessToken: 'updated-access-token',
          }),
        }),
      })
    );
  });

  it('throws validation error when store ID is missing', async () => {
    // given
    await prismaClient.store.create({
      data: {
        currency: 'USD',
        groupId: new ObjectID().toHexString(),
        pos: {
          type: 'square',
          status: PosStatus.active,
          posData: {
            accessToken: 'access-token',
          },
        },
      },
    });

    const event = {};

    // when
    await updatePos(event, context, callback, prismaClient);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Update POS error - missing store ID'),
      }),
      null
    );
  });

  it('throws error when store is missing POS', async () => {
    // given
    const store = await prismaClient.store.create({
      data: {
        currency: 'USD',
        groupId: new ObjectID().toHexString(),
      },
    });

    const event = {
      arguments: {
        storeId: store.id,
        posData: {
          accessToken: 'updated-access-token',
        },
      },
    };

    // when
    await updatePos(event, context, callback, prismaClient);

    // then
    expect(callback).toHaveBeenCalledWith(expect.anything(), null);
  });

  it('sets new posData when missing', async () => {
    // given
    const store = await prismaClient.store.create({
      data: {
        currency: 'USD',
        groupId: new ObjectID().toHexString(),
        pos: {
          type: 'square',
          status: PosStatus.active,
        },
      },
    });

    const event = {
      arguments: {
        storeId: store.id,
        posData: {
          accessToken: 'updated-access-token',
        },
      },
    };

    // when
    const result = await updatePos(event, context, callback, prismaClient);

    // then
    expect(result).toEqual(
      expect.objectContaining({
        pos: expect.objectContaining({
          posData: expect.objectContaining({
            accessToken: 'updated-access-token',
          }),
        }),
      })
    );
  });
});
