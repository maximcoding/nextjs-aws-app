import { Context } from 'aws-lambda';
import ObjectID from 'bson-objectid';
import { PrismaClient, getClient, PaymentStatus } from '@utils/prisma';
import { handler as deleteStore } from '.';
import { ErrorCode } from '@utils/errors';

describe('deleteStore()', () => {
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
    const cognitoId = 'test-cognito-id';
    const store = await prismaClient.store.create({
      data: {
        currency: 'USD',
        group: {
          create: {
            owner: {
              create: {
                id: new ObjectID().toHexString(),
                email: 'test@user.com',
                cognitoId,
              },
            },
          },
        },
      },
    });

    const event = {
      arguments: {
        storeId: store.id,
      },
      identity: {
        claims: {
          sub: cognitoId,
        },
      },
    };

    // when
    const result = await deleteStore(event, context, callback, prismaClient);

    // then
    expect(result).toEqual({ deleted: true });
  });

  it('store should not be accessible after deletion using soft delete middleware', async () => {
    // given
    const cognitoId = 'test-cognito-id';
    const store = await prismaClient.store.create({
      data: {
        currency: 'USD',
        group: {
          create: {
            owner: {
              create: {
                id: new ObjectID().toHexString(),
                email: 'test@user.com',
                cognitoId,
              },
            },
          },
        },
      },
    });

    const event = {
      arguments: {
        storeId: store.id,
      },
      identity: {
        claims: {
          sub: cognitoId,
        },
      },
    };

    // when
    await deleteStore(event, context, callback, prismaClient);

    // then
    const findUniqueResult = await prismaClient.store.findUnique({
      where: {
        id: store.id,
      },
    });

    const findManyResult = await prismaClient.store.findMany({
      where: {
        id: store.id,
      },
    });

    const [findDeletedResult] = await prismaClient.store.findMany({
      where: {
        id: store.id,
        deleted: true,
      },
    });

    expect(findUniqueResult).toEqual(null);
    expect(findManyResult).toEqual([]);
    expect(findDeletedResult).toEqual(
      expect.objectContaining({ id: store.id, deleted: true })
    );
  });

  it('should throw a not found error, if delete was executed not by the owner of the store', async () => {
    // given
    const cognitoId = 'test-cognito-id';
    const store = await prismaClient.store.create({
      data: {
        currency: 'USD',
        group: {
          create: {
            owner: {
              create: {
                id: new ObjectID().toHexString(),
                email: 'test@user.com',
                cognitoId,
              },
            },
          },
        },
      },
    });

    const event = {
      arguments: {
        storeId: store.id,
      },
      identity: {
        claims: {
          sub: 'different-id',
        },
      },
    };

    // when
    await deleteStore(event, context, callback, prismaClient);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: ErrorCode.STORE_DELETE_FAILED__STORE_NOT_FOUND,
      }),
      expect.anything()
    );
  });

  it('should throw an error, if delete was executed on a store with running campaign', async () => {
    // given
    const cognitoId = 'test-cognito-id';
    const store = await prismaClient.store.create({
      data: {
        currency: 'USD',
        group: {
          create: {
            owner: {
              create: {
                id: new ObjectID().toHexString(),
                email: 'test@user.com',
                cognitoId,
              },
            },
          },
        },
      },
    });

    await prismaClient.campaign.create({
      data: {
        storeId: store.id,
        name: 'Running campaign',
        budget: '30000',
        paymentStatus: PaymentStatus.done,
        status: 'active',
      },
    });

    const event = {
      arguments: {
        storeId: store.id,
      },
      identity: {
        claims: {
          sub: 'test-cognito-id',
        },
      },
    };

    // when
    await deleteStore(event, context, callback, prismaClient);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: ErrorCode.STORE_DELETE_FAILED__RUNNING_CAMPAIGNS,
      }),
      expect.anything()
    );
  });

  it('should delete the store if all campaigns are either paused or processing', async () => {
    // given
    const cognitoId = 'test-cognito-id';
    const store = await prismaClient.store.create({
      data: {
        currency: 'USD',
        group: {
          create: {
            owner: {
              create: {
                id: new ObjectID().toHexString(),
                email: 'test@user.com',
                cognitoId,
              },
            },
          },
        },
      },
    });

    await prismaClient.campaign.createMany({
      data: [
        {
          storeId: store.id,
          name: 'Running campaign',
          budget: '30000',
          paymentStatus: PaymentStatus.done,
          status: 'processing',
        },
        {
          storeId: store.id,
          name: 'Running campaign',
          budget: '30000',
          paymentStatus: PaymentStatus.done,
          status: 'paused',
        },
      ],
    });

    const event = {
      arguments: {
        storeId: store.id,
      },
      identity: {
        claims: {
          sub: 'test-cognito-id',
        },
      },
    };

    // when
    const result = await deleteStore(event, context, callback, prismaClient);

    // then
    expect(result).toEqual({ deleted: true });
  });

  it('should throw an error, if database client fails', async () => {
    // given
    const cognitoId = new ObjectID().toHexString();
    const store = await prismaClient.store.create({
      data: {
        currency: 'USD',
        group: {
          create: {
            owner: {
              create: {
                id: new ObjectID().toHexString(),
                email: 'test@user.com',
                cognitoId,
              },
            },
          },
        },
      },
    });

    const event = {
      arguments: {
        storeId: store.id,
      },
      identity: {
        claims: {
          sub: cognitoId,
        },
      },
    };

    jest
      .spyOn(prismaClient.store, 'delete')
      .mockRejectedValue(new Error('Database failed'));

    // when
    await deleteStore(event, context, callback, prismaClient);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Database failed'),
      }),
      expect.anything()
    );
  });
});
