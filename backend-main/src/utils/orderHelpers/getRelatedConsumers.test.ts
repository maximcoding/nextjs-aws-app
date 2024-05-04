import { PrismaClient, getClient, clear } from '@utils/prisma';
import getRelatedConsumers from './getRelatedConsumers';

describe('getRelatedConsumers', () => {
  let prisma: PrismaClient;

  beforeAll(async () => {
    prisma = await getClient();
  });

  afterEach(async () => {
    await clear('Order', prisma);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  const getConsumerAndStore = async () => {
    const consumer1 = await prisma.consumer.create({
      data: {
        email: `lorem@ipsum.${Math.random()}.com`,
        unspecified: false,
        importData: {
          set: [{ posType: 'square', remoteId: `remote-id-${Math.random()}` }],
        },
      },
    });

    const consumer2 = await prisma.consumer.create({
      data: {
        email: `lorem@ipsum.${Math.random()}.com`,
        unspecified: false,
        importData: {
          set: [{ posType: 'clover', remoteId: `remote-id-${Math.random()}` }],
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
      consumer1,
      consumer2,
      store,
    };
  };

  it('returns related consumers', async () => {
    // given
    const { consumer1, consumer2, store } = await getConsumerAndStore();

    const createOrders = [
      {
        remoteId: `remote-id-${Math.random()}`,
        storeId: store.id,
        posType: 'square',
        posData: { what: 'ever' },
        price: '12000',
        currency: 'USD',
        consumerRemoteId: consumer1.importData[0].remoteId,
        createTime: new Date('2022-12-17'),
      },
      {
        remoteId: `remote-id-${Math.random()}`,
        storeId: store.id,
        posType: 'clover',
        posData: { what: 'ever' },
        price: '12000',
        currency: 'USD',
        consumerRemoteId: consumer2.importData[0].remoteId,
        createTime: new Date('2022-12-17'),
      },
    ];

    // when
    const result = await getRelatedConsumers(createOrders, prisma);

    // then
    expect(result.length).toEqual(2);
    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          consumerId: consumer1.id,
          consumerRemoteId: consumer1.importData[0].remoteId,
          posType: 'square',
        }),
        expect.objectContaining({
          consumerId: consumer2.id,
          consumerRemoteId: consumer2.importData[0].remoteId,
          posType: 'clover',
        }),
      ])
    );
  });

  it('does not return consumer if not matching pos type', async () => {
    // given
    const { consumer1, consumer2, store } = await getConsumerAndStore();

    const createOrders = [
      {
        remoteId: `remote-id-${Math.random()}`,
        storeId: store.id,
        posType: 'unknown',
        posData: { what: 'ever' },
        price: '12000',
        currency: 'USD',
        consumerRemoteId: consumer1.importData[0].remoteId,
        createTime: new Date('2022-12-17'),
      },
      {
        remoteId: `remote-id-${Math.random()}`,
        storeId: store.id,
        posType: 'clover',
        posData: { what: 'ever' },
        price: '12000',
        currency: 'USD',
        consumerRemoteId: consumer2.importData[0].remoteId,
        createTime: new Date('2022-12-17'),
      },
    ];

    // when
    const result = await getRelatedConsumers(createOrders, prisma);

    // then
    expect(result.length).toEqual(1);
    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          consumerId: consumer2.id,
          consumerRemoteId: consumer2.importData[0].remoteId,
          posType: 'clover',
        }),
      ])
    );
  });
});
