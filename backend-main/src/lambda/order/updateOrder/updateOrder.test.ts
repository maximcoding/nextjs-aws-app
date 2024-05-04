import { Context } from 'aws-lambda';
import {
  getClient,
  PrismaClient,
  OrderConversion,
  clearAll,
} from '@utils/prisma';
import { handler as updateOrder } from './';
import ObjectID from 'bson-objectid';

describe('updateOrder', () => {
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

  beforeEach(async () => {
    await clearAll(prisma);
    jest.clearAllMocks();
  });

  const prepareData = async (orderCreateTime = new Date()) => {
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

    const order = await prisma.order.create({
      data: {
        posType: 'square',
        remoteId: `remote-id-${Math.random()}`,
        createTime: orderCreateTime,
        price: '4900',
        currency: 'USD',
        conversion: OrderConversion.anonymous,
        storeId: store.id,
      },
    });

    return {
      consumer,
      store,
      order,
    };
  };

  it('returns updated order', async () => {
    // given
    const { consumer, order } = await prepareData();

    // when
    const result = await updateOrder(
      {
        arguments: {
          order,
          data: { consumerId: consumer.id },
        },
      },
      context,
      callback,
      prisma
    );

    // then
    expect(result).toEqual(
      expect.objectContaining({
        id: order.id,
        consumerId: consumer.id,
      })
    );
  });

  describe('conversion', () => {
    it('updates conversion to "organic" if it is consumer\'s first order in System', async () => {
      // given
      const { consumer, order } = await prepareData();

      //when
      const result = await updateOrder(
        { arguments: { order, data: { consumerId: consumer.id } } },
        context,
        callback,
        prisma
      );

      // then
      expect(result).toEqual(
        expect.objectContaining({
          id: order.id,
          conversion: OrderConversion.organic,
        })
      );
    });

    it('updates conversion to "organic" if other orders in System are younger', async () => {
      // given
      const { consumer, order } = await prepareData(new Date('2023-02-28'));

      const otherStoreOrderCreateTime = new Date('2023-03-01');
      await prisma.order.create({
        data: {
          posType: 'square',
          remoteId: `remote-id-${Math.random()}`,
          createTime: otherStoreOrderCreateTime,
          price: '4900',
          currency: 'USD',
          conversion: OrderConversion.anonymous,
          storeId: new ObjectID().toHexString(),
          consumerId: consumer.id,
        },
      });

      //when
      const result = await updateOrder(
        { arguments: { order, data: { consumerId: consumer.id } } },
        context,
        callback,
        prisma
      );

      // then
      expect(result).toEqual(
        expect.objectContaining({
          id: order.id,
          conversion: OrderConversion.organic,
        })
      );
    });

    it('updates conversion to "new" if it is consumer\'s first order in Store', async () => {
      // given
      const { consumer, order } = await prepareData(new Date('2023-02-28'));

      const otherStoreOrderCreateTime = new Date('2023-02-01');
      await prisma.order.create({
        data: {
          posType: 'square',
          remoteId: `remote-id-${Math.random()}`,
          createTime: otherStoreOrderCreateTime,
          price: '4900',
          currency: 'USD',
          conversion: OrderConversion.anonymous,
          storeId: new ObjectID().toHexString(),
          consumerId: consumer.id,
        },
      });

      //when
      const result = await updateOrder(
        { arguments: { order, data: { consumerId: consumer.id } } },
        context,
        callback,
        prisma
      );

      // then
      expect(result).toEqual(
        expect.objectContaining({
          id: order.id,
          conversion: OrderConversion.new,
        })
      );
    });

    it('updated conversion to "new" if other orders in Store are younger', async () => {
      // given
      const { consumer, store, order } = await prepareData(
        new Date('2023-02-28')
      );

      const otherStoreOrderCreateTime = new Date('2023-02-01');
      await prisma.order.create({
        data: {
          posType: 'square',
          remoteId: `remote-id-${Math.random()}`,
          createTime: otherStoreOrderCreateTime,
          price: '4900',
          currency: 'USD',
          conversion: OrderConversion.new,
          storeId: new ObjectID().toHexString(),
          consumerId: consumer.id,
        },
      });

      const sameStoreOrderCreateTime = new Date('2023-03-01');
      await prisma.order.create({
        data: {
          posType: 'square',
          remoteId: `remote-id-${Math.random()}`,
          createTime: sameStoreOrderCreateTime,
          price: '4900',
          currency: 'USD',
          conversion: OrderConversion.new,
          storeId: store.id,
          consumerId: consumer.id,
        },
      });

      //when
      const result = await updateOrder(
        { arguments: { order, data: { consumerId: consumer.id } } },
        context,
        callback,
        prisma
      );

      // then
      expect(result).toEqual(
        expect.objectContaining({
          id: order.id,
          conversion: OrderConversion.new,
        })
      );
    });

    it('updates conversion to "returning" if it is consumer\'s next order in Store', async () => {
      // given
      const { consumer, store, order } = await prepareData(
        new Date('2023-02-28')
      );

      const otherStoreOrderCreateTime = new Date('2023-02-01');
      await prisma.order.create({
        data: {
          posType: 'square',
          remoteId: `remote-id-${Math.random()}`,
          createTime: otherStoreOrderCreateTime,
          price: '4900',
          currency: 'USD',
          conversion: OrderConversion.new,
          storeId: new ObjectID().toHexString(),
          consumerId: consumer.id,
        },
      });

      const sameStoreOrderCreateTime = new Date('2023-02-10');
      await prisma.order.create({
        data: {
          posType: 'square',
          remoteId: `remote-id-${Math.random()}`,
          createTime: sameStoreOrderCreateTime,
          price: '4900',
          currency: 'USD',
          conversion: OrderConversion.new,
          storeId: store.id,
          consumerId: consumer.id,
        },
      });

      //when
      const result = await updateOrder(
        { arguments: { order, data: { consumerId: consumer.id } } },
        context,
        callback,
        prisma
      );

      // then
      expect(result).toEqual(
        expect.objectContaining({
          id: order.id,
          conversion: OrderConversion.returning,
        })
      );
    });
  });

  it('throws error if order is missing', async () => {
    // given
    const { consumer } = await prepareData();

    // when
    await updateOrder(
      { arguments: { data: { consumerId: consumer.id } } },
      context,
      callback,
      prisma
    );

    // then
    expect(callback).toHaveBeenCalledWith(expect.anything(), null);
  });

  it('throw error if data to update is missing', async () => {
    // given
    const { order } = await prepareData();

    // when
    await updateOrder(
      { arguments: { order, data: {} } },
      context,
      callback,
      prisma
    );

    // then
    expect(callback).toHaveBeenCalledWith(expect.anything(), null);
  });

  it('throws error if order to update was not found', async () => {
    // given
    const { consumer, order } = await prepareData();

    await prisma.order.delete({
      where: {
        id: order.id,
      },
    });

    // when
    await updateOrder(
      { arguments: { order, data: { consumerId: consumer.id } } },
      context,
      callback,
      prisma
    );

    // then
    expect(callback).toHaveBeenCalledWith(expect.anything(), null);
  });
});
