import { OrderConversion, PrismaClient, getClient } from '@utils/prisma';
import { Context } from 'aws-lambda';
import { ZodError } from 'zod';
import { handler as createOrders, CreateOrdersEvent } from './';

describe('createOrders', () => {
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
        importData: {
          set: [{ posType: 'square', remoteId: `remote-id-${Math.random()}` }],
        },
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

  it('should return created orders', async () => {
    // given
    const orderRemoteId1 = `remote-id-${Math.random()}`;
    const orderRemoteId2 = `remote-id-${Math.random()}`;
    const { consumer, store } = await getConsumerAndStore();
    const event = {
      arguments: [
        {
          remoteId: orderRemoteId1,
          storeId: store.id,
          posType: 'square',
          posData: { what: 'ever' },
          price: '12000',
          currency: 'USD',
          consumerRemoteId: consumer.importData[0].remoteId,
          createTime: new Date('2022-12-17'),
        },
        {
          remoteId: orderRemoteId2,
          storeId: store.id,
          posType: 'square',
          posData: { what: 'ever' },
          price: '10000',
          currency: 'USD',
          consumerRemoteId: consumer.importData[0].remoteId,
          createTime: new Date('2022-12-17'),
        },
      ],
    };

    // when
    const returned = await createOrders(event, context, callback, prisma);

    // then
    expect(returned).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          remoteId: orderRemoteId1,
          storeId: store.id,
          consumerId: consumer.id,
          posType: 'square',
          price: '12000',
        }),
        expect.objectContaining({
          remoteId: orderRemoteId2,
          storeId: store.id,
          consumerId: consumer.id,
          posType: 'square',
          price: '10000',
        }),
      ])
    );
  });

  it('should create orders and relate consumer to them', async () => {
    // given
    const orderRemoteId1 = `remote-id-${Math.random()}`;
    const orderRemoteId2 = `remote-id-${Math.random()}`;
    const { consumer, store } = await getConsumerAndStore();
    const event = {
      arguments: [
        {
          remoteId: orderRemoteId1,
          storeId: store.id,
          posType: 'square',
          posData: { what: 'ever' },
          price: '12000',
          currency: 'USD',
          consumerRemoteId: consumer.importData[0].remoteId,
          createTime: new Date('2022-12-17'),
        },
        {
          remoteId: orderRemoteId2,
          storeId: store.id,
          posType: 'square',
          posData: { what: 'ever' },
          price: '10000',
          currency: 'USD',
          consumerRemoteId: consumer.importData[0].remoteId,
          createTime: new Date('2022-12-17'),
        },
      ],
    };

    // when
    await createOrders(event, context, callback, prisma);

    // then
    const createdOrders = await prisma.order.findMany({
      where: {
        remoteId: {
          in: [orderRemoteId1, orderRemoteId2],
        },
      },
    });

    expect(createdOrders).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          remoteId: orderRemoteId1,
          storeId: store.id,
          consumerId: consumer.id,
          posType: 'square',
          price: '12000',
          currency: 'USD',
        }),
        expect.objectContaining({
          remoteId: orderRemoteId2,
          storeId: store.id,
          consumerId: consumer.id,
          posType: 'square',
          price: '10000',
          currency: 'USD',
        }),
      ])
    );
  });

  it('should not create order and relate consumer if posType doesnt match', async () => {
    // given
    const orderRemoteId1 = `remote-id-${Math.random()}`;
    const orderRemoteId2 = `remote-id-${Math.random()}`;
    const { consumer, store } = await getConsumerAndStore();
    const event = {
      arguments: [
        {
          remoteId: orderRemoteId1,
          storeId: store.id,
          posType: 'unknown',
          posData: { what: 'ever' },
          price: '12000',
          currency: 'USD',
          consumerRemoteId: consumer.importData[0].remoteId,
          createTime: new Date('2022-12-17'),
        },
        {
          remoteId: orderRemoteId2,
          storeId: store.id,
          posType: 'square',
          posData: { what: 'ever' },
          price: '10000',
          currency: 'USD',
          consumerRemoteId: consumer.importData[0].remoteId,
          createTime: new Date('2022-12-17'),
        },
      ],
    };

    // when
    await createOrders(event, context, callback, prisma);

    // then
    const createdOrders = await prisma.order.findMany({
      where: {
        remoteId: {
          in: [orderRemoteId1, orderRemoteId2],
        },
      },
    });

    expect(createdOrders.length).toEqual(1);
    expect(createdOrders).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          remoteId: orderRemoteId2,
          storeId: store.id,
          consumerId: consumer.id,
          posType: 'square',
          price: '10000',
          currency: 'USD',
        }),
      ])
    );
  });

  it('should handle orders without remoteConsumerId', async () => {
    // given
    const orderRemoteId1 = `remote-id-${Math.random()}`;
    const { consumer, store } = await getConsumerAndStore();
    const event = {
      arguments: [
        {
          remoteId: orderRemoteId1,
          storeId: store.id,
          posType: 'square',
          posData: { what: 'ever' },
          price: '12000',
          currency: 'USD',
          createTime: new Date('2022-12-17'),
          consumerRemoteId: null,
        },
        {
          remoteId: orderRemoteId1,
          storeId: store.id,
          posType: 'square',
          posData: { what: 'ever' },
          price: '12000',
          currency: 'USD',
          consumerRemoteId: consumer.importData[0].remoteId,
          createTime: new Date('2022-12-17'),
        },
      ],
    };

    // when
    const result = await createOrders(event, context, callback, prisma);

    // then

    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          remoteId: orderRemoteId1,
          storeId: store.id,
          posType: 'square',
          price: '12000',
        }),
      ])
    );
  });

  it('should save conversion type if provided, or set it as organic otherwise', async () => {
    // given
    const orderRemoteId1 = `remote-id-${Math.random()}`;
    const orderRemoteId2 = `remote-id-${Math.random()}`;
    const { store, consumer } = await getConsumerAndStore();
    const event = {
      arguments: [
        {
          remoteId: orderRemoteId1,
          storeId: store.id,
          posType: 'square',
          posData: { what: 'ever' },
          price: '12000',
          currency: 'USD',
          createTime: new Date('2022-12-17'),
          consumerRemoteId: consumer.importData[0].remoteId,
          conversion: OrderConversion.returning,
        },
        {
          remoteId: orderRemoteId2,
          storeId: store.id,
          posType: 'square',
          posData: { what: 'ever' },
          price: '10000',
          currency: 'USD',
          consumerRemoteId: consumer.importData[0].remoteId,
          createTime: new Date('2022-12-17'),
        },
      ],
    };

    // when
    await createOrders(event, context, callback, prisma);

    // then
    const createdOrders = await prisma.order.findMany({
      where: {
        remoteId: {
          in: [orderRemoteId1, orderRemoteId2],
        },
      },
    });

    expect(createdOrders).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          remoteId: orderRemoteId1,
          storeId: store.id,
          posType: 'square',
          price: '12000',
          currency: 'USD',
          consumerId: consumer.id,
          conversion: OrderConversion.returning,
        }),
        expect.objectContaining({
          remoteId: orderRemoteId2,
          storeId: store.id,
          posType: 'square',
          price: '10000',
          currency: 'USD',
          consumerId: consumer.id,
          conversion: OrderConversion.organic,
        }),
      ])
    );
  });

  it('should throw validation error when payload is missing', async () => {
    // given
    const event = {} as CreateOrdersEvent;

    // when
    await createOrders(event, context, callback, prisma);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.any(ZodError),
      expect.anything()
    );
  });
});
