import { addHours } from 'date-fns';
import ObjectID from 'bson-objectid';
import {
  PrismaClient,
  Store as DBStore,
  Order as DBOrder,
  Consumer as DBConsumer,
  getClient,
  clearAll,
  OrderConversion,
} from '@utils/prisma';
import getNewConversionForExistingOrder from './getNewConversionForExistingOrder';

describe('getNewConversionForExistingOrder', () => {
  let prisma: PrismaClient;
  let store: DBStore;
  let consumer: DBConsumer;
  let order: DBOrder;

  const orderDate = new Date('2023-06-14');

  beforeAll(async () => {
    prisma = await getClient();
  });

  beforeEach(async () => {
    store = await prisma.store.create({
      data: {
        currency: 'USD',
        group: {
          create: {
            owner: {
              create: {
                cognitoId: 'test-cognito-id',
                email: 'test-email',
              },
            },
          },
        },
      },
    });

    consumer = await prisma.consumer.create({
      data: {
        email: 'some-test-email',
        unspecified: false,
      },
    });

    order = await prisma.order.create({
      data: {
        remoteId: 'some-remote-id',
        storeId: store.id,
        posType: 'unknown',
        price: '1000',
        currency: 'USD',
        createTime: orderDate,
        conversion: OrderConversion.anonymous,
      },
    });
  });

  afterEach(async () => {
    await clearAll(prisma);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('returns conversion "organic" if consumer does not have any older orders in the system', async () => {
    // given
    // order for another store and younger than updated order
    await prisma.order.create({
      data: {
        remoteId: 'some-other-remote-id',
        storeId: new ObjectID().toHexString(),
        posType: 'unknown',
        price: '2000',
        currency: 'USD',
        createTime: addHours(orderDate, 4),
        conversion: OrderConversion.new,
        consumerId: consumer.id,
      },
    });

    // when
    const result = await getNewConversionForExistingOrder(
      order,
      consumer.id,
      prisma
    );

    // then
    expect(result).toEqual(OrderConversion.organic);
  });

  it('returns conversion "new" if consumer does not have any older orders for the given store', async () => {
    // given
    // order for another store and older than updated order
    await prisma.order.create({
      data: {
        remoteId: 'some-other-remote-id',
        storeId: new ObjectID().toHexString(),
        posType: 'unknown',
        price: '2000',
        currency: 'USD',
        createTime: addHours(orderDate, -4),
        conversion: OrderConversion.anonymous,
        consumerId: consumer.id,
      },
    });

    // order for the same store, but younger
    await prisma.order.create({
      data: {
        remoteId: 'some-other-remote-id-2',
        storeId: store.id,
        posType: 'unknown',
        price: '2000',
        currency: 'USD',
        createTime: addHours(orderDate, 4),
        conversion: OrderConversion.new,
        consumerId: consumer.id,
      },
    });

    // when
    const result = await getNewConversionForExistingOrder(
      order,
      consumer.id,
      prisma
    );

    // then
    expect(result).toEqual(OrderConversion.new);
  });

  it('returns conversion "returning" if consumer has older orders for the given store', async () => {
    // given
    // order for another store and older than updated order
    await prisma.order.create({
      data: {
        remoteId: 'some-other-remote-id',
        storeId: new ObjectID().toHexString(),
        posType: 'unknown',
        price: '2000',
        currency: 'USD',
        createTime: addHours(orderDate, -6),
        conversion: OrderConversion.anonymous,
        consumerId: consumer.id,
      },
    });

    // order for the same store, but older
    await prisma.order.create({
      data: {
        remoteId: 'some-other-remote-id-2',
        storeId: store.id,
        posType: 'unknown',
        price: '2000',
        currency: 'USD',
        createTime: addHours(orderDate, -4),
        conversion: OrderConversion.new,
        consumerId: consumer.id,
      },
    });

    // when
    const result = await getNewConversionForExistingOrder(
      order,
      consumer.id,
      prisma
    );

    // then
    expect(result).toEqual(OrderConversion.returning);
  });
});
