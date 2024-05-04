import { Context } from 'aws-lambda';
import {
  OrderConversion,
  PrismaClient,
  clearAll,
  getClient,
} from '@utils/prisma';
import { handler as getNewConsumersForStore } from '.';

describe('getConsumersBy', () => {
  let prisma: PrismaClient;

  const context = {} as Context;

  const callback = jest.fn();

  beforeAll(async () => {
    prisma = await getClient();

    await clearAll(prisma);
  });

  beforeEach(async () => {
    jest.restoreAllMocks();

    await clearAll(prisma);
  });

  const getStore = () =>
    prisma.store.create({
      data: {
        currency: 'USD',
        group: {
          create: {
            owner: {
              create: {
                email: `test-email-${Math.random()}`,
                cognitoId: `irrelevant-id-${Math.random()}`,
              },
            },
          },
        },
      },
    });

  it('should return customers assigned to the store', async () => {
    // given
    const store = await getStore();
    const email1 = `email-${Math.random()}`;
    const phone2 = `phone-${Math.random()}`;
    await prisma.consumer.create({
      data: {
        email: email1,
        unspecified: false,
        orders: {
          create: {
            remoteId: `order-remote-id-${Math.random()}`,
            storeId: store.id,
            posType: 'square',
            price: '12000',
            currency: 'USD',
            conversion: OrderConversion.new,
            createTime: new Date('2022-12-17'),
            createdAt: new Date('2022-12-17'),
          },
        },
      },
    });

    await prisma.consumer.create({
      data: {
        phoneNumber: phone2,
        unspecified: false,
        orders: {
          create: {
            remoteId: `order-remote-id-${Math.random()}`,
            storeId: store.id,
            posType: 'square',
            price: '12000',
            currency: 'USD',
            conversion: OrderConversion.new,
            createTime: new Date('2022-12-17'),
            createdAt: new Date('2022-12-17'),
          },
        },
      },
    });

    const event = {
      arguments: {
        storeId: store.id,
        createDate: new Date('2022-12-16'),
      },
    };

    // when
    const customersResult = await getNewConsumersForStore(
      event,
      context,
      callback,
      prisma
    );

    // then
    expect(customersResult?.elements).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          email: email1,
        }),
        expect.objectContaining({
          phoneNumber: phone2,
        }),
      ])
    );
  });

  it('should not return customers that made purchase in the store in the past already', async () => {
    // given
    const store = await getStore();
    const email1 = `email-${Math.random()}`;
    const phone2 = `phone-${Math.random()}`;
    await prisma.consumer.create({
      data: {
        email: email1,
        unspecified: false,
        orders: {
          create: {
            remoteId: `order-remote-id-${Math.random()}`,
            storeId: store.id,
            posType: 'square',
            price: '12000',
            currency: 'USD',
            conversion: OrderConversion.new,
            createTime: new Date('2022-12-17'),
            createdAt: new Date('2022-12-17'),
          },
        },
      },
    });

    await prisma.consumer.create({
      data: {
        phoneNumber: phone2,
        unspecified: false,
        orders: {
          createMany: {
            data: [
              {
                remoteId: `order-remote-id-${Math.random()}`,
                storeId: store.id,
                posType: 'square',
                price: '12000',
                currency: 'USD',
                conversion: OrderConversion.new,
                createTime: new Date('2022-12-17'),
                createdAt: new Date('2022-12-17'),
              },
              {
                remoteId: `order-remote-id-${Math.random()}`,
                storeId: store.id,
                posType: 'square',
                price: '12000',
                currency: 'USD',
                conversion: OrderConversion.new,
                createTime: new Date('2022-12-12'),
                createdAt: new Date('2022-12-12'),
              },
            ],
          },
        },
      },
    });

    const event = {
      arguments: {
        storeId: store.id,
        createDate: new Date('2022-12-16'),
      },
    };

    // when
    const customersResult = await getNewConsumersForStore(
      event,
      context,
      callback,
      prisma
    );

    // then
    expect(customersResult?.elements).toEqual(
      expect.not.arrayContaining([
        expect.objectContaining({
          phoneNumber: phone2,
        }),
      ])
    );
  });

  it('should return customers that made multiple purchase in the store', async () => {
    // given
    const store = await getStore();
    const phone2 = `phone-${Math.random()}`;

    await prisma.consumer.create({
      data: {
        phoneNumber: phone2,
        unspecified: false,
        orders: {
          createMany: {
            data: [
              {
                remoteId: `order-remote-id-${Math.random()}`,
                storeId: store.id,
                posType: 'square',
                price: '12000',
                currency: 'USD',
                conversion: OrderConversion.new,
                createTime: new Date('2022-12-17'),
                createdAt: new Date('2022-12-17'),
              },
              {
                remoteId: `order-remote-id-${Math.random()}`,
                storeId: store.id,
                posType: 'square',
                price: '12000',
                currency: 'USD',
                conversion: OrderConversion.new,
                createTime: new Date('2022-12-16'),
                createdAt: new Date('2022-12-16'),
              },
            ],
          },
        },
      },
    });

    const event = {
      arguments: {
        storeId: store.id,
        createDate: new Date('2022-12-15'),
      },
    };

    // when
    const customersResult = await getNewConsumersForStore(
      event,
      context,
      callback,
      prisma
    );

    // then
    expect(customersResult?.elements).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          phoneNumber: phone2,
        }),
      ])
    );
  });

  it('should return empty array, if there is no orders leading to consumers', async () => {
    // given
    const store = await getStore();
    await prisma.consumer.createMany({
      data: [{ unspecified: false }, { unspecified: false }],
    });
    const event = {
      arguments: {
        storeId: store.id,
        createDate: new Date('2022-12-16'),
      },
    };

    // when
    const consumersResponse = await getNewConsumersForStore(
      event,
      context,
      callback,
      prisma
    );

    // then
    expect(consumersResponse?.elements).toEqual([]);
  });

  it('should respect the pagination', async () => {
    // given
    const store = await getStore();
    const consumer1 = await prisma.consumer.create({
      data: {
        email: `email-${Math.random()}`,
        unspecified: false,
        orders: {
          create: {
            remoteId: `order-remote-id-${Math.random()}`,
            storeId: store.id,
            posType: 'square',
            price: '12000',
            currency: 'USD',
            conversion: OrderConversion.new,
            createTime: new Date('2022-12-17'),
            createdAt: new Date('2022-12-17'),
          },
        },
      },
    });

    const consumer2 = await prisma.consumer.create({
      data: {
        email: `email-${Math.random()}`,
        unspecified: false,
        orders: {
          create: {
            remoteId: `order-remote-id-${Math.random()}`,
            storeId: store.id,
            posType: 'square',
            price: '12000',
            currency: 'USD',
            conversion: OrderConversion.new,
            createTime: new Date('2022-12-17'),
            createdAt: new Date('2022-12-17'),
          },
        },
      },
    });

    const consumer3 = await prisma.consumer.create({
      data: {
        email: `email-${Math.random()}`,
        unspecified: false,
        orders: {
          create: {
            remoteId: `order-remote-id-${Math.random()}`,
            storeId: store.id,
            posType: 'square',
            price: '12000',
            currency: 'USD',
            conversion: OrderConversion.new,
            createTime: new Date('2022-12-17'),
            createdAt: new Date('2022-12-17'),
          },
        },
      },
    });

    const event = {
      arguments: {
        paginate: true,
        storeId: store.id,
        createDate: new Date('2022-12-16'),
        limit: '2',
      },
    };

    // when
    const result1 = await getNewConsumersForStore(
      event,
      context,
      callback,
      prisma
    );

    const cursor =
      typeof result1?.cursor === 'string' ? result1?.cursor : undefined;

    const result2 = await getNewConsumersForStore(
      {
        arguments: {
          ...event.arguments,
          cursor,
        },
      },
      context,
      callback,
      prisma
    );

    // then
    expect(result1?.elements.length).toEqual(2);
    expect(result1?.elements).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: consumer1.id,
        }),
        expect.objectContaining({
          id: consumer2.id,
        }),
      ])
    );
    expect(result2?.elements.length).toEqual(1);
    expect(result2?.elements).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: consumer3.id,
        }),
      ])
    );
  });
});
