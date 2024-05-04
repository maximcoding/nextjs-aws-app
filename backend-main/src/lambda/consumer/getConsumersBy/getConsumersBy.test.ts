import { Context } from 'aws-lambda';
import {
  OrderConversion,
  PrismaClient,
  clear,
  clearAll,
  getClient,
} from '@utils/prisma';
import { handler as getConsumersBy } from '.';
import ObjectID from 'bson-objectid';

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
    await clear('Consumer', prisma);
  });

  afterEach(async () => {
    await prisma.$transaction([prisma.consumer.deleteMany()]);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('storeId', () => {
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
            },
          },
        },
      });

      const event = {
        arguments: {
          storeId: store.id,
        },
      };

      // when
      const customersResult = await getConsumersBy(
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

    it('should return empty array, if there is no orders leading to consumers', async () => {
      // given
      const store = await getStore();
      await prisma.consumer.createMany({
        data: [{ unspecified: false }, { unspecified: false }],
      });
      const event = {
        arguments: {
          storeId: store.id,
        },
      };

      // when
      const consumersResponse = await getConsumersBy(
        event,
        context,
        callback,
        prisma
      );

      // then
      expect(consumersResponse?.elements).toEqual([]);
    });
  });

  describe('createDate', () => {
    it('should return only consumers that were created after given date', async () => {
      const seededConsumers = [
        {
          id: new ObjectID().toHexString(),
          unspecified: false,
          createdAt: new Date('2022-12-20'),
        },
        {
          id: new ObjectID().toHexString(),
          unspecified: false,
          createdAt: new Date('2022-12-18'),
        },
        {
          id: new ObjectID().toHexString(),
          unspecified: false,
          createdAt: new Date('2022-12-19'),
        },
        {
          id: new ObjectID().toHexString(),
          unspecified: false,
          createdAt: new Date('2022-12-17'),
        },
      ];

      await prisma.consumer.createMany({
        data: seededConsumers,
      });

      const event = {
        arguments: {
          createDate: new Date('2022-12-17'),
        },
      };

      // when
      const consumersResponse = await getConsumersBy(
        event,
        context,
        callback,
        prisma
      );

      // then
      expect(consumersResponse?.elements.length).toEqual(3);
      expect(consumersResponse?.elements).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ id: seededConsumers[0].id }),
          expect.objectContaining({ id: seededConsumers[1].id }),
          expect.objectContaining({ id: seededConsumers[2].id }),
        ])
      );
    });

    it('should return empty array, if no consumers were created after given date', async () => {
      const seededConsumers = [
        {
          id: new ObjectID().toHexString(),
          unspecified: false,
          createdAt: new Date('2022-12-20'),
        },
        {
          id: new ObjectID().toHexString(),
          unspecified: false,
          createdAt: new Date('2022-12-18'),
        },
        {
          id: new ObjectID().toHexString(),
          unspecified: false,
          createdAt: new Date('2022-12-19'),
        },
        {
          id: new ObjectID().toHexString(),
          unspecified: false,
          createdAt: new Date('2022-12-17'),
        },
      ];

      await prisma.consumer.createMany({
        data: seededConsumers,
      });

      const event = {
        arguments: {
          createDate: new Date('2022-12-21'),
        },
      };

      // when
      const consumersResponse = await getConsumersBy(
        event,
        context,
        callback,
        prisma
      );

      // then
      expect(consumersResponse?.elements.length).toEqual(0);
    });
  });

  describe('pagination', () => {
    it('should return only provided number of consumers', async () => {
      await prisma.consumer.createMany({
        data: [
          { unspecified: false },
          { unspecified: false },
          { unspecified: false },
          { unspecified: false },
        ],
      });

      const event = {
        arguments: {
          paginate: true,
          limit: '2',
        },
      };

      // when
      const consumersResponse = await getConsumersBy(
        event,
        context,
        callback,
        prisma
      );

      // then
      expect(consumersResponse?.elements.length).toEqual(2);
    });

    it('should return next batch of consumers', async () => {
      const seededConsumers = [
        {
          id: new ObjectID().toHexString(),
          unspecified: false,
          createdAt: new Date('2022-12-20'),
        },
        {
          id: new ObjectID().toHexString(),
          unspecified: false,
          createdAt: new Date('2022-12-18'),
        },
        {
          id: new ObjectID().toHexString(),
          unspecified: false,
          createdAt: new Date('2022-12-19'),
        },
        {
          id: new ObjectID().toHexString(),
          unspecified: false,
          createdAt: new Date('2022-12-17'),
        },
      ];
      await prisma.consumer.createMany({
        data: seededConsumers,
      });

      const event = {
        arguments: {
          paginate: true,
          limit: '2',
          cursor: seededConsumers[1].id,
        },
      };

      // when
      const consumersResponse = await getConsumersBy(
        event,
        context,
        callback,
        prisma
      );

      // then
      expect(consumersResponse?.elements.length).toEqual(2),
        expect(consumersResponse?.elements).toEqual(
          expect.arrayContaining([
            expect.objectContaining({ id: seededConsumers[0].id }),
            expect.objectContaining({ id: seededConsumers[2].id }),
          ])
        );
    });

    it('should return cursor, if more consumers are available', async () => {
      const seededConsumers = [
        {
          id: new ObjectID().toHexString(),
          unspecified: false,
          createdAt: new Date('2022-12-20'),
        },
        {
          id: new ObjectID().toHexString(),
          unspecified: false,
          createdAt: new Date('2022-12-18'),
        },
        {
          id: new ObjectID().toHexString(),
          unspecified: false,
          createdAt: new Date('2022-12-19'),
        },
        {
          id: new ObjectID().toHexString(),
          unspecified: false,
          createdAt: new Date('2022-12-17'),
        },
      ];
      await prisma.consumer.createMany({
        data: seededConsumers,
      });

      const event = {
        arguments: {
          paginate: true,
          limit: '2',
          cursor: seededConsumers[1].id,
        },
      };

      // when
      const consumersResponse = await getConsumersBy(
        event,
        context,
        callback,
        prisma
      );

      // then
      expect(consumersResponse?.cursor).toEqual(
        consumersResponse?.elements.at(-1)?.id
      );
    });

    it('should not return cursor, if all consumers were returned', async () => {
      const seededConsumers = [
        {
          id: new ObjectID().toHexString(),
          unspecified: false,
          createdAt: new Date('2022-12-20'),
        },
        {
          id: new ObjectID().toHexString(),
          unspecified: false,
          createdAt: new Date('2022-12-18'),
        },
        {
          id: new ObjectID().toHexString(),
          unspecified: false,
          createdAt: new Date('2022-12-19'),
        },
        {
          id: new ObjectID().toHexString(),
          unspecified: false,
          createdAt: new Date('2022-12-17'),
        },
      ];
      await prisma.consumer.createMany({
        data: seededConsumers,
      });

      const event = {
        arguments: {
          paginate: true,
          limit: '5',
          cursor: seededConsumers[1].id,
        },
      };

      // when
      const consumersResponse = await getConsumersBy(
        event,
        context,
        callback,
        prisma
      );

      // then
      expect(consumersResponse?.cursor).toEqual(false);
    });
  });
});
