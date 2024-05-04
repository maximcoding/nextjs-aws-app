import { Context } from 'aws-lambda';
import ObjectID from 'bson-objectid';
import { addDays, format } from 'date-fns';
import {
  PrismaClient,
  getClient,
  CampaignStatus,
  PaymentStatus,
  AdSetType,
  clearAll,
} from '@utils/prisma';
import { CurrencyUtils } from '@utils/currency-utils';
import { fromDBCampaignToCampaignDTO } from '../../../campaign/mappers';
import { handler as getCommercialStatistics } from './';

describe('getCommercialStatistics()', () => {
  let prismaClient: PrismaClient;

  const currencyUtilsMock = {
    getCurrencyForCountry: () => null,
    convertFrom: async ({ from, amount }) => {
      switch (from) {
        case 'EUR':
          return amount * 2;
        case 'PLN':
          return amount / 2;
        default:
          return amount * 100;
      }
    },
  } satisfies CurrencyUtils;

  const context = {} as Context;
  const callback = jest.fn();

  beforeAll(async () => {
    prismaClient = await getClient();
  });

  afterEach(async () => {
    jest.resetAllMocks();
    await clearAll(prismaClient);
  });

  afterAll(() => prismaClient.$disconnect());

  it('should return commercial statistics for given campaign', async () => {
    // given
    const consumers = await Promise.all([
      prismaClient.consumer.create({
        data: {
          unspecified: false,
        },
      }),
      prismaClient.consumer.create({
        data: {
          unspecified: false,
        },
      }),
      prismaClient.consumer.create({
        data: {
          unspecified: false,
        },
      }),
    ]);

    const store = await prismaClient.store.create({
      data: {
        currency: 'USD',
        group: {
          create: {
            deleted: false,
            ownerId: new ObjectID().toHexString(),
          },
        },
      },
    });

    const store2 = await prismaClient.store.create({
      data: {
        currency: 'USD',
        groupId: new ObjectID().toHexString(),
      },
    });

    const returningAdSetId = new ObjectID().toHexString();
    const newAdSetId = new ObjectID().toHexString();
    const date = new Date('2022-12-17');

    await prismaClient.order.createMany({
      data: [
        {
          consumerId: consumers[0].id,
          storeId: store.id,
          posType: 'square',
          price: '8000',
          currency: 'USD',
          createdAt: date,
          createTime: date,
          conversion: 'returning',
        },
        {
          consumerId: consumers[1].id,
          storeId: store2.id,
          posType: 'square',
          price: '10000',
          currency: 'USD',
          createdAt: date,
          createTime: date,
          conversion: 'new',
        },
        {
          consumerId: consumers[2].id,
          storeId: store.id,
          posType: 'square',
          price: '12000',
          currency: 'USD',
          createdAt: date,
          createTime: date,
          conversion: 'new',
        },
      ],
    });

    const campaign = await prismaClient.campaign.create({
      data: {
        name: 'test campaign',
        budget: '1200',
        status: CampaignStatus.active,
        storeId: store.id,
        paymentStatus: PaymentStatus.done,
        adSets: {
          createMany: {
            data: [
              {
                id: newAdSetId,
                adSetType: AdSetType.new,
                remoteId: 'remote-id-new',
              },
              {
                id: returningAdSetId,
                adSetType: AdSetType.returning,
                remoteId: 'remote-id-returning',
              },
            ],
          },
        },
      },
      include: {
        adSets: {
          include: {
            content: true,
            sharedAudiences: true,
            storeAudiences: true,
          },
        },
        store: {
          include: {
            group: true,
          },
        },
      },
    });

    const event = {
      arguments: {
        campaign: fromDBCampaignToCampaignDTO(campaign),
        date: format(date, 'yyyy-MM-dd'),
      },
    };

    // when
    const result = await getCommercialStatistics(
      event,
      context,
      callback,
      prismaClient,
      currencyUtilsMock
    );

    // then
    expect(result).toEqual(
      expect.arrayContaining([
        {
          adSetId: returningAdSetId,
          revenue: 8000,
          conversion: 1,
          type: AdSetType.returning,
        },
        {
          adSetId: newAdSetId,
          revenue: 12000,
          conversion: 1,
          type: AdSetType.new,
        },
      ])
    );
  });

  it('should not include unconverted orders', async () => {
    const consumers = await Promise.all([
      prismaClient.consumer.create({
        data: {
          unspecified: false,
        },
      }),
      prismaClient.consumer.create({
        data: {
          unspecified: false,
        },
      }),
    ]);

    const store = await prismaClient.store.create({
      data: {
        currency: 'USD',
        group: {
          create: {
            deleted: false,
            ownerId: new ObjectID().toHexString(),
          },
        },
      },
    });

    const returningAdSetId = new ObjectID().toHexString();
    const newAdSetId = new ObjectID().toHexString();
    const date = new Date('2022-12-17');
    const dateWeekBefore = addDays(new Date('2022-12-17'), -7);

    await prismaClient.order.createMany({
      data: [
        {
          consumerId: consumers[0].id,
          storeId: store.id,
          posType: 'square',
          price: '8000',
          currency: 'USD',
          createdAt: date,
          createTime: date,
          conversion: 'returning',
        },
        {
          consumerId: consumers[0].id,
          storeId: store.id,
          posType: 'square',
          price: '12000',
          currency: 'USD',
          createdAt: dateWeekBefore,
          createTime: dateWeekBefore,
          conversion: 'returning',
        },
        {
          consumerId: consumers[1].id,
          storeId: store.id,
          posType: 'square',
          price: '12000',
          currency: 'USD',
          createdAt: date,
          createTime: date,
          conversion: 'new',
        },
      ],
    });

    const campaign = await prismaClient.campaign.create({
      data: {
        name: 'test campaign',
        budget: '1200',
        status: CampaignStatus.active,
        storeId: store.id,
        paymentStatus: PaymentStatus.done,
        adSets: {
          createMany: {
            data: [
              {
                id: newAdSetId,
                adSetType: AdSetType.new,
                remoteId: 'remote-id-new',
              },
              {
                id: returningAdSetId,
                adSetType: AdSetType.returning,
                remoteId: 'remote-id-returning',
              },
            ],
          },
        },
      },
      include: {
        adSets: {
          include: {
            content: true,
            sharedAudiences: true,
            storeAudiences: true,
          },
        },
        store: {
          include: {
            group: true,
          },
        },
      },
    });

    const event = {
      arguments: {
        campaign: fromDBCampaignToCampaignDTO(campaign),
        date: format(date, 'yyyy-MM-dd'),
      },
    };

    // when
    const result = await getCommercialStatistics(
      event,
      context,
      callback,
      prismaClient,
      currencyUtilsMock
    );

    // then
    expect(result).toEqual(
      expect.arrayContaining([
        {
          adSetId: returningAdSetId,
          revenue: 0,
          conversion: 0,
          type: AdSetType.returning,
        },
        {
          adSetId: newAdSetId,
          revenue: 12000,
          conversion: 1,
          type: AdSetType.new,
        },
      ])
    );
  });

  it('should summarize all orders of the converted user for a given day', async () => {
    // given
    const consumers = await Promise.all([
      prismaClient.consumer.create({
        data: {
          unspecified: false,
        },
      }),
      prismaClient.consumer.create({
        data: {
          unspecified: false,
        },
      }),
    ]);

    const store = await prismaClient.store.create({
      data: {
        currency: 'USD',
        group: {
          create: {
            deleted: false,
            ownerId: new ObjectID().toHexString(),
          },
        },
      },
    });

    const returningAdSetId = new ObjectID().toHexString();
    const newAdSetId = new ObjectID().toHexString();
    const date = new Date('2022-12-17');

    await prismaClient.order.createMany({
      data: [
        {
          consumerId: consumers[0].id,
          storeId: store.id,
          posType: 'square',
          price: '8000',
          currency: 'USD',
          createdAt: date,
          createTime: date,
          conversion: 'returning',
        },
        {
          consumerId: consumers[0].id,
          storeId: store.id,
          posType: 'square',
          price: '12000',
          currency: 'USD',
          createdAt: date,
          createTime: date,
          conversion: 'returning',
        },
        {
          consumerId: consumers[1].id,
          storeId: store.id,
          posType: 'square',
          price: '12000',
          currency: 'USD',
          createdAt: date,
          createTime: date,
          conversion: 'new',
        },
      ],
    });

    const campaign = await prismaClient.campaign.create({
      data: {
        name: 'test campaign',
        budget: '1200',
        status: CampaignStatus.active,
        storeId: store.id,
        paymentStatus: PaymentStatus.done,
        adSets: {
          createMany: {
            data: [
              {
                id: newAdSetId,
                adSetType: AdSetType.new,
                remoteId: 'remote-id-new',
              },
              {
                id: returningAdSetId,
                adSetType: AdSetType.returning,
                remoteId: 'remote-id-returning',
              },
            ],
          },
        },
      },
      include: {
        adSets: {
          include: {
            content: true,
            sharedAudiences: true,
            storeAudiences: true,
          },
        },
        store: {
          include: {
            group: true,
          },
        },
      },
    });

    const event = {
      arguments: {
        campaign: fromDBCampaignToCampaignDTO(campaign),
        date: format(date, 'yyyy-MM-dd'),
      },
    };

    // when
    const result = await getCommercialStatistics(
      event,
      context,
      callback,
      prismaClient,
      currencyUtilsMock
    );

    // then
    expect(result).toEqual(
      expect.arrayContaining([
        {
          adSetId: returningAdSetId,
          revenue: 20000,
          conversion: 2,
          type: AdSetType.returning,
        },
        {
          adSetId: newAdSetId,
          revenue: 12000,
          conversion: 1,
          type: AdSetType.new,
        },
      ])
    );
  });

  it('should skip statistics for not existing adSet', async () => {
    // given
    const consumers = await Promise.all([
      prismaClient.consumer.create({
        data: {
          unspecified: false,
        },
      }),
      prismaClient.consumer.create({
        data: {
          unspecified: false,
        },
      }),
    ]);

    const store = await prismaClient.store.create({
      data: {
        currency: 'USD',
        group: {
          create: {
            deleted: false,
            ownerId: new ObjectID().toHexString(),
          },
        },
      },
    });

    const returningAdSetId = new ObjectID().toHexString();
    const newAdSetId = new ObjectID().toHexString();
    const date = new Date('2022-12-17');

    await prismaClient.order.createMany({
      data: [
        {
          consumerId: consumers[0].id,
          storeId: store.id,
          posType: 'square',
          price: '8000',
          currency: 'USD',
          createdAt: date,
          createTime: date,
          conversion: 'returning',
        },
      ],
    });

    const campaign = await prismaClient.campaign.create({
      data: {
        name: 'test campaign',
        budget: '1200',
        status: CampaignStatus.active,
        storeId: store.id,
        paymentStatus: PaymentStatus.done,
        adSets: {
          createMany: {
            data: [
              {
                id: newAdSetId,
                adSetType: AdSetType.new,
                remoteId: 'remote-id-new',
              },
              {
                id: returningAdSetId,
                adSetType: AdSetType.returning,
                remoteId: 'remote-id-returning',
              },
            ],
          },
        },
      },
      include: {
        adSets: {
          include: {
            content: true,
            sharedAudiences: true,
            storeAudiences: true,
          },
        },
        store: {
          include: {
            group: true,
          },
        },
      },
    });

    const event = {
      arguments: {
        campaign: fromDBCampaignToCampaignDTO(campaign),
        date: format(date, 'yyyy-MM-dd'),
      },
    };

    // when
    const result = await getCommercialStatistics(
      event,
      context,
      callback,
      prismaClient,
      currencyUtilsMock
    );

    // then
    expect(result).toEqual(
      expect.arrayContaining([
        {
          adSetId: returningAdSetId,
          revenue: 8000,
          conversion: 1,
          type: AdSetType.returning,
        },
      ])
    );
  });

  it('converts prices to USD', async () => {
    // given
    const consumers = await Promise.all([
      prismaClient.consumer.create({
        data: {
          unspecified: false,
        },
      }),
      prismaClient.consumer.create({
        data: {
          unspecified: false,
        },
      }),
      prismaClient.consumer.create({
        data: {
          unspecified: false,
        },
      }),
    ]);

    const store = await prismaClient.store.create({
      data: {
        currency: 'EUR',
        group: {
          create: {
            deleted: false,
            ownerId: new ObjectID().toHexString(),
          },
        },
      },
    });

    const returningAdSetId = new ObjectID().toHexString();
    const newAdSetId = new ObjectID().toHexString();
    const date = new Date('2022-12-17');

    await prismaClient.order.createMany({
      data: [
        {
          consumerId: consumers[0].id,
          storeId: store.id,
          posType: 'square',
          price: '8000',
          currency: 'EUR',
          createdAt: date,
          createTime: date,
          conversion: 'returning',
        },
        {
          consumerId: consumers[1].id,
          storeId: store.id,
          posType: 'square',
          price: '5000',
          currency: 'EUR',
          createdAt: date,
          createTime: date,
          conversion: 'new',
        },
        {
          consumerId: consumers[2].id,
          storeId: store.id,
          posType: 'square',
          price: '12000',
          currency: 'PLN',
          createdAt: date,
          createTime: date,
          conversion: 'new',
        },
      ],
    });

    const campaign = await prismaClient.campaign.create({
      data: {
        name: 'test campaign',
        budget: '1200',
        status: CampaignStatus.active,
        storeId: store.id,
        paymentStatus: PaymentStatus.done,
        adSets: {
          createMany: {
            data: [
              {
                id: newAdSetId,
                adSetType: AdSetType.new,
                remoteId: 'remote-id-new',
              },
              {
                id: returningAdSetId,
                adSetType: AdSetType.returning,
                remoteId: 'remote-id-returning',
              },
            ],
          },
        },
      },
      include: {
        adSets: {
          include: {
            content: true,
            sharedAudiences: true,
            storeAudiences: true,
          },
        },
        store: {
          include: {
            group: true,
          },
        },
      },
    });

    const event = {
      arguments: {
        campaign: fromDBCampaignToCampaignDTO(campaign),
        date: format(date, 'yyyy-MM-dd'),
      },
    };

    // when
    const result = await getCommercialStatistics(
      event,
      context,
      callback,
      prismaClient,
      currencyUtilsMock
    );

    // then
    expect(result).toEqual(
      expect.arrayContaining([
        {
          adSetId: returningAdSetId,
          revenue: 16000,
          conversion: 1,
          type: AdSetType.returning,
        },
        {
          adSetId: newAdSetId,
          revenue: 16000,
          conversion: 2,
          type: AdSetType.new,
        },
      ])
    );
  });

  it('does not convert USD to USD', async () => {
    // given
    const consumer = await prismaClient.consumer.create({
      data: {
        unspecified: false,
      },
    });

    const store = await prismaClient.store.create({
      data: {
        currency: 'EUR',
        group: {
          create: {
            deleted: false,
            ownerId: new ObjectID().toHexString(),
          },
        },
      },
    });

    const returningAdSetId = new ObjectID().toHexString();
    const date = new Date('2022-12-17');

    await prismaClient.order.createMany({
      data: [
        {
          consumerId: consumer.id,
          storeId: store.id,
          posType: 'square',
          price: '10000',
          currency: 'USD',
          createdAt: date,
          createTime: date,
          conversion: 'returning',
        },
        {
          consumerId: consumer.id,
          storeId: store.id,
          posType: 'square',
          price: '10000',
          currency: 'EUR',
          createdAt: date,
          createTime: date,
          conversion: 'returning',
        },
        {
          consumerId: consumer.id,
          storeId: store.id,
          posType: 'square',
          price: '10000',
          currency: 'PLN',
          createdAt: date,
          createTime: date,
          conversion: 'returning',
        },
      ],
    });

    const campaign = await prismaClient.campaign.create({
      data: {
        name: 'test campaign',
        budget: '1200',
        status: CampaignStatus.active,
        storeId: store.id,
        paymentStatus: PaymentStatus.done,
        adSets: {
          createMany: {
            data: [
              {
                id: returningAdSetId,
                adSetType: AdSetType.returning,
                remoteId: 'remote-id-returning',
              },
            ],
          },
        },
      },
      include: {
        adSets: {
          include: {
            content: true,
            sharedAudiences: true,
            storeAudiences: true,
          },
        },
        store: {
          include: {
            group: true,
          },
        },
      },
    });

    const event = {
      arguments: {
        campaign: fromDBCampaignToCampaignDTO(campaign),
        date: format(date, 'yyyy-MM-dd'),
      },
    };

    // when
    const result = await getCommercialStatistics(
      event,
      context,
      callback,
      prismaClient,
      currencyUtilsMock
    );

    // then
    expect(result).toEqual(
      expect.arrayContaining([
        {
          adSetId: returningAdSetId,
          revenue: 35000,
          conversion: 3,
          type: AdSetType.returning,
        },
      ])
    );
  });
});
