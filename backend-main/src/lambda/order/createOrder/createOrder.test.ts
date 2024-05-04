import { OrderConversion, PrismaClient, getClient } from '@utils/prisma';
import { Context } from 'aws-lambda';
import ObjectID from 'bson-objectid';
import { ZodError } from 'zod';
import { CreateOrderEvent, handler as createOrder } from './';

describe('createOrder', () => {
  const callback = jest.fn();

  const context = {} as Context;

  let prisma: PrismaClient;

  beforeAll(async () => {
    prisma = await getClient();
  });

  afterEach(() => {
    callback.mockReset();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  const getConsumerAndStore = async () => {
    const consumer = await prisma.consumer.create({
      data: {
        email: `lorem@ipsum.${Math.random()}.com`,
        unspecified: false,
      },
    });

    const store = await prisma.store.create({
      data: {
        currency: 'USD',
        group: {
          create: {
            owner: {
              create: {
                cognitoId: `cognito-id-${Math.random()}`,
                email: `user-email-${Math.random()}@rmail.com`,
              },
            },
          },
        },
      },
    });

    return {
      consumer,
      store,
    };
  };

  it('should return created order', async () => {
    // given
    const { consumer, store } = await getConsumerAndStore();
    const remoteId = `remote-id-${Math.random()}`;
    const event = {
      arguments: {
        createOrder: {
          remoteId,
          storeId: store.id,
          posType: 'square',
          posData: { what: 'ever' },
          price: '12000',
          currency: 'USD',
          createTime: new Date('2022-12-17'),
        },
        consumer,
      },
    };

    // when
    const result = await createOrder(event, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.objectContaining({
        remoteId,
        storeId: store.id,
        consumerId: consumer.id,
      })
    );
  });

  it('should set order conversion to "organic", if it is consumers first order in system', async () => {
    // given
    const { consumer, store } = await getConsumerAndStore();
    const remoteId = `remote-id-${Math.random()}`;
    const event = {
      arguments: {
        createOrder: {
          remoteId,
          storeId: store.id,
          posType: 'square',
          posData: { what: 'ever' },
          price: '12000',
          currency: 'USD',
          createTime: new Date('2022-12-17'),
        },
        consumer: {
          id: consumer.id,
          unspecified: true,
        },
      },
    };

    // when
    const result = await createOrder(event, context, callback, prisma);

    // then
    expect(result?.conversion).toEqual(OrderConversion.organic);
  });

  it('should set order conversion to "anonymous", if consumer is missing', async () => {
    // given
    const { store } = await getConsumerAndStore();
    const remoteId = `remote-id-${Math.random()}`;
    const event = {
      arguments: {
        createOrder: {
          remoteId,
          storeId: store.id,
          posType: 'square',
          posData: { what: 'ever' },
          price: '12000',
          currency: 'USD',
          createTime: new Date('2022-12-17'),
        },
        consumer: null,
      },
    };

    // when
    const result = await createOrder(event, context, callback, prisma);

    // then
    expect(result?.conversion).toEqual(OrderConversion.anonymous);
  });

  it('should set order conversion to "new", if it is consumers first order in the store', async () => {
    // given
    const { consumer, store } = await getConsumerAndStore();
    await prisma.order.create({
      data: {
        remoteId: 'another-remote',
        storeId: new ObjectID().toHexString(),
        consumerId: consumer.id,
        posType: 'square',
        price: '12000',
        currency: 'USD',
        createTime: new Date('2022-12-17'),
        conversion: OrderConversion.organic,
      },
    });

    const remoteId = `remote-id-${Math.random()}`;
    const event = {
      arguments: {
        createOrder: {
          remoteId,
          storeId: store.id,
          posType: 'square',
          posData: { what: 'ever' },
          price: '12000',
          currency: 'USD',
          createTime: new Date('2022-12-17'),
        },
        consumer,
      },
    };

    // when
    const result = await createOrder(event, context, callback, prisma);

    // then
    expect(result?.conversion).toEqual(OrderConversion.new);
  });

  it('should set order conversion to "returning", if it is consumers next order in the store', async () => {
    // given
    const { consumer, store } = await getConsumerAndStore();
    await prisma.order.create({
      data: {
        remoteId: 'another-remote',
        storeId: store.id,
        consumerId: consumer.id,
        posType: 'square',
        price: '12000',
        currency: 'USD',
        createTime: new Date('2022-12-17'),
        conversion: OrderConversion.organic,
      },
    });

    const remoteId = `remote-id-${Math.random()}`;
    const event = {
      arguments: {
        createOrder: {
          remoteId,
          storeId: store.id,
          posType: 'square',
          posData: { what: 'ever' },
          price: '12000',
          currency: 'USD',
          createTime: new Date('2022-12-17'),
        },
        consumer,
      },
    };

    // when
    const result = await createOrder(event, context, callback, prisma);

    // then
    expect(result?.conversion).toEqual(OrderConversion.returning);
  });

  it('should set order conversion to the one set in the payload', async () => {
    // given
    const { consumer, store } = await getConsumerAndStore();

    const remoteId = `remote-id-${Math.random()}`;
    const event = {
      arguments: {
        createOrder: {
          remoteId,
          storeId: store.id,
          posType: 'square',
          posData: { what: 'ever' },
          price: '12000',
          currency: 'USD',
          createTime: new Date('2022-12-17'),
          conversion: OrderConversion.returning,
        },
        consumer,
      },
    };

    // when
    const result = await createOrder(event, context, callback, prisma);

    // then
    expect(result?.conversion).toEqual(OrderConversion.returning);
  });

  it('should throw validation error when payload is missing', async () => {
    // given
    const event = {} as CreateOrderEvent;

    // when
    await createOrder(event, context, callback, prisma);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.any(ZodError),
      expect.anything()
    );
  });
});
