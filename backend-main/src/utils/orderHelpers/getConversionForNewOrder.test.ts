import ObjectID from 'bson-objectid';
import {
  getClient,
  PrismaClient,
  clearAll,
  Store as DBStore,
  OrderConversion,
} from '@utils/prisma';
import { CreateOrder } from './types';
import getConversionForNewOrder from './getConversionForNewOrder';

describe('getConversionForNewOrder', () => {
  let prisma: PrismaClient;
  let store: DBStore;
  let createOrderData: CreateOrder;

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

    createOrderData = {
      remoteId: 'some-remote-id',
      posData: {},
      createTime: new Date(),
      price: '100',
      currency: 'USD',
      posType: 'unknown',
      storeId: store.id,
    };
  });

  afterEach(async () => {
    await clearAll(prisma);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('returns conversion "anonymous" if consumer ID is missing', async () => {
    // given
    const consumerId = null;

    // when
    const result = await getConversionForNewOrder(
      createOrderData,
      consumerId,
      prisma
    );

    // then
    expect(result).toEqual(OrderConversion.anonymous);
  });

  it('returns conversion "organic" if it is consumers first order in the system', async () => {
    // given
    const consumer = await prisma.consumer.create({
      data: {
        email: 'some-consumer-email',
        unspecified: false,
      },
    });

    // when
    const result = await getConversionForNewOrder(
      createOrderData,
      consumer.id,
      prisma
    );

    // then
    expect(result).toEqual(OrderConversion.organic);
  });

  it('returns conversion "new" if it is consumers first order in the store, but not first in the system', async () => {
    // given
    const consumer = await prisma.consumer.create({
      data: {
        email: 'some-consumer-email',
        unspecified: false,
      },
    });

    await prisma.order.create({
      data: {
        remoteId: 'some-remote-id',
        storeId: new ObjectID().toHexString(),
        consumerId: consumer.id,
        posType: 'unknown',
        price: '1000',
        currency: 'USD',
        createTime: new Date(),
        conversion: OrderConversion.organic,
      },
    });

    // when
    const result = await getConversionForNewOrder(
      createOrderData,
      consumer.id,
      prisma
    );

    // then
    expect(result).toEqual(OrderConversion.new);
  });

  it('returns conversion "returning" if it is consumers next order in the store', async () => {
    // given
    const consumer = await prisma.consumer.create({
      data: {
        email: 'some-consumer-email',
        unspecified: false,
      },
    });

    await prisma.order.create({
      data: {
        remoteId: 'some-remote-id',
        storeId: store.id,
        consumerId: consumer.id,
        posType: 'unknown',
        price: '1000',
        currency: 'USD',
        createTime: new Date(),
        conversion: OrderConversion.organic,
      },
    });

    // when
    const result = await getConversionForNewOrder(
      createOrderData,
      consumer.id,
      prisma
    );

    // then
    expect(result).toEqual(OrderConversion.returning);
  });
});
