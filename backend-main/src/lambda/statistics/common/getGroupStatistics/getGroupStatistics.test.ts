import { Context } from 'aws-lambda';
import ObjectID from 'bson-objectid';
import {
  PrismaClient,
  getClient as getPrismaClient,
  clearAll,
  CampaignStatus,
  PaymentStatus,
  AdSetType,
} from '@utils/prisma';
import {
  DocumentClient,
  getClient as getDocumentClient,
  getUniqueDate,
} from '@utils/dynamo-db-client';
import { SocialType } from '@prisma/client';

jest.mock('@utils/dynamo-db-client');

const TABLE_NAME = 'CampaignStatisticsV3';
process.env.TABLE_NAME = TABLE_NAME;

import { handler as getGroupStatistics } from './';

describe('getGroupStatistics', () => {
  const context = {} as Context;
  const callback = jest.fn();

  let prisma: PrismaClient;
  let documentClient: DocumentClient;

  beforeAll(async () => {
    prisma = await getPrismaClient();
    documentClient = getDocumentClient();
  });

  afterEach(async () => {
    jest.resetAllMocks();
    await clearAll(prisma);
  });

  afterAll(() => {
    delete process.env.TABLE_NAME;
  });

  it('returns statistics for group with single store and single campaign', async () => {
    // given
    const group = await prisma.group.create({
      data: {
        ownerId: new ObjectID().toHexString(),
      },
    });

    const store = await prisma.store.create({
      data: {
        groupId: group.id,
        currency: 'USD',
      },
    });

    const campaign = await prisma.campaign.create({
      data: {
        storeId: store.id,
        name: 'Test Campaign',
        budget: '20000',
        status: CampaignStatus.active,
        paymentStatus: PaymentStatus.done,
      },
    });

    const newAdSet = await prisma.adSet.create({
      data: {
        campaignId: campaign.id,
        adSetType: AdSetType.new,
        remoteId: 'test-new-ad-set',
      },
    });

    const returningAdSet = await prisma.adSet.create({
      data: {
        campaignId: campaign.id,
        adSetType: AdSetType.returning,
        remoteId: 'test-returning-ad-set',
      },
    });

    await documentClient
      .batchWrite({
        RequestItems: {
          [TABLE_NAME]: [
            {
              PutRequest: {
                Item: {
                  adSetId: newAdSet.id,
                  createdForDay: new Date('2023-07-12').toISOString(),
                  conversion: 5,
                  customerBase: 30,
                  revenue: 3000,
                  type: AdSetType.new,
                  social: [
                    {
                      adViews: 6,
                      reach: 20,
                      budgetSpent: 20,
                      ages: [
                        {
                          name: '18-20',
                          amount: 5,
                        },
                        {
                          name: '20-25',
                          amount: 15,
                        },
                      ],
                      reactions: 6,
                      genders: [
                        {
                          name: 'male',
                          amount: 5,
                        },
                        {
                          name: 'female',
                          amount: 6,
                        },
                        {
                          name: 'unknown',
                          amount: 2,
                        },
                      ],
                      platform: SocialType.facebook,
                      platforms: [
                        {
                          name: 'facebook',
                          amount: 100,
                        },
                        {
                          name: 'instagram',
                          amount: 1000,
                        },
                      ],
                    },
                  ],
                },
              },
            },
            {
              PutRequest: {
                Item: {
                  adSetId: newAdSet.id,
                  createdForDay: new Date('2023-07-13').toISOString(),
                  conversion: 10,
                  customerBase: 40,
                  revenue: 30000,
                  type: AdSetType.new,
                  social: [
                    {
                      adViews: 6,
                      reach: 20,
                      budgetSpent: 20,
                      ages: [
                        {
                          name: '18-20',
                          amount: 5,
                        },
                        {
                          name: '20-25',
                          amount: 15,
                        },
                      ],
                      reactions: 6,
                      genders: [
                        {
                          name: 'male',
                          amount: 5,
                        },
                        {
                          name: 'female',
                          amount: 6,
                        },
                        {
                          name: 'unknown',
                          amount: 2,
                        },
                      ],
                      platform: SocialType.facebook,
                      platforms: [
                        {
                          name: 'facebook',
                          amount: 100,
                        },
                        {
                          name: 'instagram',
                          amount: 1000,
                        },
                      ],
                    },
                  ],
                },
              },
            },
            {
              PutRequest: {
                Item: {
                  adSetId: returningAdSet.id,
                  createdForDay: new Date('2023-07-14').toISOString(),
                  conversion: 5,
                  customerBase: 30,
                  revenue: 3000,
                  type: AdSetType.returning,
                  social: [
                    {
                      adViews: 6,
                      reach: 20,
                      budgetSpent: 20,
                      ages: [
                        {
                          name: '18-20',
                          amount: 5,
                        },
                        {
                          name: '20-25',
                          amount: 15,
                        },
                      ],
                      reactions: 6,
                      genders: [
                        {
                          name: 'male',
                          amount: 5,
                        },
                        {
                          name: 'female',
                          amount: 6,
                        },
                        {
                          name: 'unknown',
                          amount: 2,
                        },
                      ],
                      platform: SocialType.facebook,
                      platforms: [
                        {
                          name: 'facebook',
                          amount: 100,
                        },
                        {
                          name: 'instagram',
                          amount: 1000,
                        },
                      ],
                    },
                  ],
                },
              },
            },
            {
              PutRequest: {
                Item: {
                  adSetId: returningAdSet.id,
                  createdForDay: new Date('2023-07-15').toISOString(),
                  conversion: 10,
                  customerBase: 40,
                  revenue: 30000,
                  type: AdSetType.returning,
                  social: [
                    {
                      adViews: 6,
                      reach: 20,
                      budgetSpent: 20,
                      ages: [
                        {
                          name: '18-20',
                          amount: 5,
                        },
                        {
                          name: '20-25',
                          amount: 15,
                        },
                      ],
                      reactions: 6,
                      genders: [
                        {
                          name: 'male',
                          amount: 5,
                        },
                        {
                          name: 'female',
                          amount: 6,
                        },
                        {
                          name: 'unknown',
                          amount: 2,
                        },
                      ],
                      platform: SocialType.facebook,
                      platforms: [
                        {
                          name: 'facebook',
                          amount: 100,
                        },
                        {
                          name: 'instagram',
                          amount: 1000,
                        },
                      ],
                    },
                  ],
                },
              },
            },
          ],
        },
      })
      .promise();

    // when
    const result = await getGroupStatistics(
      {
        arguments: { groupId: group.id },
        identity: {
          claims: {
            sub: 'some-claims-sub',
          },
        },
      },
      context,
      callback,
      prisma,
      documentClient
    );

    // then
    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          storeId: store.id,
          campaignId: campaign.id,
          adSetsStatistics: expect.arrayContaining([
            expect.objectContaining({
              adSetId: newAdSet.id,
              adSetType: AdSetType.new,
              summaries: [],
              statistics: expect.arrayContaining([
                expect.objectContaining({
                  createdForDay: new Date('2023-07-12').toISOString(),
                }),
                expect.objectContaining({
                  createdForDay: new Date('2023-07-13').toISOString(),
                }),
              ]),
            }),
            expect.objectContaining({
              adSetId: returningAdSet.id,
              adSetType: AdSetType.returning,
              summaries: [],
              statistics: expect.arrayContaining([
                expect.objectContaining({
                  createdForDay: new Date('2023-07-14').toISOString(),
                }),
                expect.objectContaining({
                  createdForDay: new Date('2023-07-15').toISOString(),
                }),
              ]),
            }),
          ]),
        }),
      ])
    );
  });

  it('returns statistics for group with multiple stores and multiple campaigns', async () => {
    // given
    const group = await prisma.group.create({
      data: {
        ownerId: new ObjectID().toHexString(),
      },
    });

    const store1 = await prisma.store.create({
      data: {
        groupId: group.id,
        currency: 'USD',
      },
    });

    const store2 = await prisma.store.create({
      data: {
        groupId: group.id,
        currency: 'USD',
      },
    });

    const store1Campaign1 = await prisma.campaign.create({
      data: {
        storeId: store1.id,
        name: 'Test Campaign 001',
        budget: '20000',
        status: CampaignStatus.active,
        paymentStatus: PaymentStatus.done,
      },
    });

    const store1Campaign1NewAdSet = await prisma.adSet.create({
      data: {
        campaignId: store1Campaign1.id,
        adSetType: AdSetType.new,
        remoteId: 'test-new-ad-set',
      },
    });

    const store1Campaign1ReturningAdSet = await prisma.adSet.create({
      data: {
        campaignId: store1Campaign1.id,
        adSetType: AdSetType.returning,
        remoteId: 'test-returning-ad-set',
      },
    });

    const store1Campaign2 = await prisma.campaign.create({
      data: {
        storeId: store1.id,
        name: 'Test Campaign 002',
        budget: '40000',
        status: CampaignStatus.active,
        paymentStatus: PaymentStatus.done,
      },
    });

    const store1Campaign2NewAdSet = await prisma.adSet.create({
      data: {
        campaignId: store1Campaign2.id,
        adSetType: AdSetType.new,
        remoteId: 'test-new-ad-set',
      },
    });

    const store1Campaign2ReturningAdSet = await prisma.adSet.create({
      data: {
        campaignId: store1Campaign2.id,
        adSetType: AdSetType.returning,
        remoteId: 'test-returning-ad-set',
      },
    });

    const store2Campaign1 = await prisma.campaign.create({
      data: {
        storeId: store2.id,
        name: 'Test Campaign 003',
        budget: '80000',
        status: CampaignStatus.active,
        paymentStatus: PaymentStatus.done,
      },
    });

    const store2Campaign1NewAdSet = await prisma.adSet.create({
      data: {
        campaignId: store2Campaign1.id,
        adSetType: AdSetType.new,
        remoteId: 'test-new-ad-set',
      },
    });

    const store2Campaign1ReturningAdSet = await prisma.adSet.create({
      data: {
        campaignId: store2Campaign1.id,
        adSetType: AdSetType.returning,
        remoteId: 'test-returning-ad-set',
      },
    });

    await documentClient
      .batchWrite({
        RequestItems: {
          [TABLE_NAME]: [
            // Store 1 - Campaign 1

            {
              PutRequest: {
                Item: {
                  adSetId: store1Campaign1NewAdSet.id,
                  createdForDay: new Date('2023-06-01').toISOString(),
                  conversion: 5,
                  customerBase: 30,
                  revenue: 3000,
                  type: AdSetType.new,
                  social: [
                    {
                      adViews: 6,
                      reach: 20,
                      budgetSpent: 20,
                      ages: [
                        {
                          name: '18-20',
                          amount: 5,
                        },
                        {
                          name: '20-25',
                          amount: 15,
                        },
                      ],
                      reactions: 6,
                      genders: [
                        {
                          name: 'male',
                          amount: 5,
                        },
                        {
                          name: 'female',
                          amount: 6,
                        },
                        {
                          name: 'unknown',
                          amount: 2,
                        },
                      ],
                      platform: SocialType.facebook,
                      platforms: [
                        {
                          name: 'facebook',
                          amount: 100,
                        },
                        {
                          name: 'instagram',
                          amount: 1000,
                        },
                      ],
                    },
                  ],
                },
              },
            },
            {
              PutRequest: {
                Item: {
                  adSetId: store1Campaign1NewAdSet.id,
                  createdForDay: new Date('2023-06-02').toISOString(),
                  conversion: 10,
                  customerBase: 40,
                  revenue: 30000,
                  type: AdSetType.new,
                  social: [
                    {
                      adViews: 6,
                      reach: 20,
                      budgetSpent: 20,
                      ages: [
                        {
                          name: '18-20',
                          amount: 5,
                        },
                        {
                          name: '20-25',
                          amount: 15,
                        },
                      ],
                      reactions: 6,
                      genders: [
                        {
                          name: 'male',
                          amount: 5,
                        },
                        {
                          name: 'female',
                          amount: 6,
                        },
                        {
                          name: 'unknown',
                          amount: 2,
                        },
                      ],
                      platform: SocialType.facebook,
                      platforms: [
                        {
                          name: 'facebook',
                          amount: 100,
                        },
                        {
                          name: 'instagram',
                          amount: 1000,
                        },
                      ],
                    },
                  ],
                },
              },
            },
            {
              PutRequest: {
                Item: {
                  adSetId: store1Campaign1ReturningAdSet.id,
                  createdForDay: new Date('2023-06-03').toISOString(),
                  conversion: 5,
                  customerBase: 30,
                  revenue: 3000,
                  type: AdSetType.returning,
                  social: [
                    {
                      adViews: 6,
                      reach: 20,
                      budgetSpent: 20,
                      ages: [
                        {
                          name: '18-20',
                          amount: 5,
                        },
                        {
                          name: '20-25',
                          amount: 15,
                        },
                      ],
                      reactions: 6,
                      genders: [
                        {
                          name: 'male',
                          amount: 5,
                        },
                        {
                          name: 'female',
                          amount: 6,
                        },
                        {
                          name: 'unknown',
                          amount: 2,
                        },
                      ],
                      platform: SocialType.facebook,
                      platforms: [
                        {
                          name: 'facebook',
                          amount: 100,
                        },
                        {
                          name: 'instagram',
                          amount: 1000,
                        },
                      ],
                    },
                  ],
                },
              },
            },
            {
              PutRequest: {
                Item: {
                  adSetId: store1Campaign1ReturningAdSet.id,
                  createdForDay: new Date('2023-06-04').toISOString(),
                  conversion: 10,
                  customerBase: 40,
                  revenue: 30000,
                  type: AdSetType.returning,
                  social: [
                    {
                      adViews: 6,
                      reach: 20,
                      budgetSpent: 20,
                      ages: [
                        {
                          name: '18-20',
                          amount: 5,
                        },
                        {
                          name: '20-25',
                          amount: 15,
                        },
                      ],
                      reactions: 6,
                      genders: [
                        {
                          name: 'male',
                          amount: 5,
                        },
                        {
                          name: 'female',
                          amount: 6,
                        },
                        {
                          name: 'unknown',
                          amount: 2,
                        },
                      ],
                      platform: SocialType.facebook,
                      platforms: [
                        {
                          name: 'facebook',
                          amount: 100,
                        },
                        {
                          name: 'instagram',
                          amount: 1000,
                        },
                      ],
                    },
                  ],
                },
              },
            },

            // Store 1 - Campaign 2

            {
              PutRequest: {
                Item: {
                  adSetId: store1Campaign2NewAdSet.id,
                  createdForDay: new Date('2023-06-05').toISOString(),
                  conversion: 5,
                  customerBase: 30,
                  revenue: 3000,
                  type: AdSetType.new,
                  social: [
                    {
                      adViews: 6,
                      reach: 20,
                      budgetSpent: 20,
                      ages: [
                        {
                          name: '18-20',
                          amount: 5,
                        },
                        {
                          name: '20-25',
                          amount: 15,
                        },
                      ],
                      reactions: 6,
                      genders: [
                        {
                          name: 'male',
                          amount: 5,
                        },
                        {
                          name: 'female',
                          amount: 6,
                        },
                        {
                          name: 'unknown',
                          amount: 2,
                        },
                      ],
                      platform: SocialType.facebook,
                      platforms: [
                        {
                          name: 'facebook',
                          amount: 100,
                        },
                        {
                          name: 'instagram',
                          amount: 1000,
                        },
                      ],
                    },
                  ],
                },
              },
            },
            {
              PutRequest: {
                Item: {
                  adSetId: store1Campaign2NewAdSet.id,
                  createdForDay: new Date('2023-06-06').toISOString(),
                  conversion: 10,
                  customerBase: 40,
                  revenue: 30000,
                  type: AdSetType.new,
                  social: [
                    {
                      adViews: 6,
                      reach: 20,
                      budgetSpent: 20,
                      ages: [
                        {
                          name: '18-20',
                          amount: 5,
                        },
                        {
                          name: '20-25',
                          amount: 15,
                        },
                      ],
                      reactions: 6,
                      genders: [
                        {
                          name: 'male',
                          amount: 5,
                        },
                        {
                          name: 'female',
                          amount: 6,
                        },
                        {
                          name: 'unknown',
                          amount: 2,
                        },
                      ],
                      platform: SocialType.facebook,
                      platforms: [
                        {
                          name: 'facebook',
                          amount: 100,
                        },
                        {
                          name: 'instagram',
                          amount: 1000,
                        },
                      ],
                    },
                  ],
                },
              },
            },
            {
              PutRequest: {
                Item: {
                  adSetId: store1Campaign2ReturningAdSet.id,
                  createdForDay: new Date('2023-06-07').toISOString(),
                  conversion: 5,
                  customerBase: 30,
                  revenue: 3000,
                  type: AdSetType.returning,
                  social: [
                    {
                      adViews: 6,
                      reach: 20,
                      budgetSpent: 20,
                      ages: [
                        {
                          name: '18-20',
                          amount: 5,
                        },
                        {
                          name: '20-25',
                          amount: 15,
                        },
                      ],
                      reactions: 6,
                      genders: [
                        {
                          name: 'male',
                          amount: 5,
                        },
                        {
                          name: 'female',
                          amount: 6,
                        },
                        {
                          name: 'unknown',
                          amount: 2,
                        },
                      ],
                      platform: SocialType.facebook,
                      platforms: [
                        {
                          name: 'facebook',
                          amount: 100,
                        },
                        {
                          name: 'instagram',
                          amount: 1000,
                        },
                      ],
                    },
                  ],
                },
              },
            },
            {
              PutRequest: {
                Item: {
                  adSetId: store1Campaign2ReturningAdSet.id,
                  createdForDay: new Date('2023-06-08').toISOString(),
                  conversion: 10,
                  customerBase: 40,
                  revenue: 30000,
                  type: AdSetType.returning,
                  social: [
                    {
                      adViews: 6,
                      reach: 20,
                      budgetSpent: 20,
                      ages: [
                        {
                          name: '18-20',
                          amount: 5,
                        },
                        {
                          name: '20-25',
                          amount: 15,
                        },
                      ],
                      reactions: 6,
                      genders: [
                        {
                          name: 'male',
                          amount: 5,
                        },
                        {
                          name: 'female',
                          amount: 6,
                        },
                        {
                          name: 'unknown',
                          amount: 2,
                        },
                      ],
                      platform: SocialType.facebook,
                      platforms: [
                        {
                          name: 'facebook',
                          amount: 100,
                        },
                        {
                          name: 'instagram',
                          amount: 1000,
                        },
                      ],
                    },
                  ],
                },
              },
            },

            // Store 2 - Campaign 1

            {
              PutRequest: {
                Item: {
                  adSetId: store2Campaign1NewAdSet.id,
                  createdForDay: new Date('2023-06-09').toISOString(),
                  conversion: 5,
                  customerBase: 30,
                  revenue: 3000,
                  type: AdSetType.new,
                  social: [
                    {
                      adViews: 6,
                      reach: 20,
                      budgetSpent: 20,
                      ages: [
                        {
                          name: '18-20',
                          amount: 5,
                        },
                        {
                          name: '20-25',
                          amount: 15,
                        },
                      ],
                      reactions: 6,
                      genders: [
                        {
                          name: 'male',
                          amount: 5,
                        },
                        {
                          name: 'female',
                          amount: 6,
                        },
                        {
                          name: 'unknown',
                          amount: 2,
                        },
                      ],
                      platform: SocialType.facebook,
                      platforms: [
                        {
                          name: 'facebook',
                          amount: 100,
                        },
                        {
                          name: 'instagram',
                          amount: 1000,
                        },
                      ],
                    },
                  ],
                },
              },
            },
            {
              PutRequest: {
                Item: {
                  adSetId: store2Campaign1NewAdSet.id,
                  createdForDay: new Date('2023-06-10').toISOString(),
                  conversion: 10,
                  customerBase: 40,
                  revenue: 30000,
                  type: AdSetType.new,
                  social: [
                    {
                      adViews: 6,
                      reach: 20,
                      budgetSpent: 20,
                      ages: [
                        {
                          name: '18-20',
                          amount: 5,
                        },
                        {
                          name: '20-25',
                          amount: 15,
                        },
                      ],
                      reactions: 6,
                      genders: [
                        {
                          name: 'male',
                          amount: 5,
                        },
                        {
                          name: 'female',
                          amount: 6,
                        },
                        {
                          name: 'unknown',
                          amount: 2,
                        },
                      ],
                      platform: SocialType.facebook,
                      platforms: [
                        {
                          name: 'facebook',
                          amount: 100,
                        },
                        {
                          name: 'instagram',
                          amount: 1000,
                        },
                      ],
                    },
                  ],
                },
              },
            },
            {
              PutRequest: {
                Item: {
                  adSetId: store2Campaign1ReturningAdSet.id,
                  createdForDay: new Date('2023-06-11').toISOString(),
                  conversion: 5,
                  customerBase: 30,
                  revenue: 3000,
                  type: AdSetType.returning,
                  social: [
                    {
                      adViews: 6,
                      reach: 20,
                      budgetSpent: 20,
                      ages: [
                        {
                          name: '18-20',
                          amount: 5,
                        },
                        {
                          name: '20-25',
                          amount: 15,
                        },
                      ],
                      reactions: 6,
                      genders: [
                        {
                          name: 'male',
                          amount: 5,
                        },
                        {
                          name: 'female',
                          amount: 6,
                        },
                        {
                          name: 'unknown',
                          amount: 2,
                        },
                      ],
                      platform: SocialType.facebook,
                      platforms: [
                        {
                          name: 'facebook',
                          amount: 100,
                        },
                        {
                          name: 'instagram',
                          amount: 1000,
                        },
                      ],
                    },
                  ],
                },
              },
            },
            {
              PutRequest: {
                Item: {
                  adSetId: store2Campaign1ReturningAdSet.id,
                  createdForDay: new Date('2023-06-12').toISOString(),
                  conversion: 10,
                  customerBase: 40,
                  revenue: 30000,
                  type: AdSetType.returning,
                  social: [
                    {
                      adViews: 6,
                      reach: 20,
                      budgetSpent: 20,
                      ages: [
                        {
                          name: '18-20',
                          amount: 5,
                        },
                        {
                          name: '20-25',
                          amount: 15,
                        },
                      ],
                      reactions: 6,
                      genders: [
                        {
                          name: 'male',
                          amount: 5,
                        },
                        {
                          name: 'female',
                          amount: 6,
                        },
                        {
                          name: 'unknown',
                          amount: 2,
                        },
                      ],
                      platform: SocialType.facebook,
                      platforms: [
                        {
                          name: 'facebook',
                          amount: 100,
                        },
                        {
                          name: 'instagram',
                          amount: 1000,
                        },
                      ],
                    },
                  ],
                },
              },
            },
          ],
        },
      })
      .promise();

    // when
    const result = await getGroupStatistics(
      {
        arguments: { groupId: group.id },
        identity: {
          claims: {
            sub: 'some-claims-sub',
          },
        },
      },
      context,
      callback,
      prisma,
      documentClient
    );

    // then
    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          storeId: store1.id,
          campaignId: store1Campaign1.id,
          adSetsStatistics: expect.arrayContaining([
            expect.objectContaining({
              adSetId: store1Campaign1NewAdSet.id,
              adSetType: AdSetType.new,
              summaries: [],
              statistics: expect.arrayContaining([
                expect.objectContaining({
                  createdForDay: new Date('2023-06-01').toISOString(),
                }),
                expect.objectContaining({
                  createdForDay: new Date('2023-06-02').toISOString(),
                }),
              ]),
            }),
            expect.objectContaining({
              adSetId: store1Campaign1ReturningAdSet.id,
              adSetType: AdSetType.returning,
              summaries: [],
              statistics: expect.arrayContaining([
                expect.objectContaining({
                  createdForDay: new Date('2023-06-03').toISOString(),
                }),
                expect.objectContaining({
                  createdForDay: new Date('2023-06-04').toISOString(),
                }),
              ]),
            }),
          ]),
        }),
        expect.objectContaining({
          storeId: store1.id,
          campaignId: store1Campaign2.id,
          adSetsStatistics: expect.arrayContaining([
            expect.objectContaining({
              adSetId: store1Campaign2NewAdSet.id,
              adSetType: AdSetType.new,
              summaries: [],
              statistics: expect.arrayContaining([
                expect.objectContaining({
                  createdForDay: new Date('2023-06-05').toISOString(),
                }),
                expect.objectContaining({
                  createdForDay: new Date('2023-06-06').toISOString(),
                }),
              ]),
            }),
            expect.objectContaining({
              adSetId: store1Campaign2ReturningAdSet.id,
              adSetType: AdSetType.returning,
              summaries: [],
              statistics: expect.arrayContaining([
                expect.objectContaining({
                  createdForDay: new Date('2023-06-07').toISOString(),
                }),
                expect.objectContaining({
                  createdForDay: new Date('2023-06-08').toISOString(),
                }),
              ]),
            }),
          ]),
        }),
        expect.objectContaining({
          storeId: store2.id,
          campaignId: store2Campaign1.id,
          adSetsStatistics: expect.arrayContaining([
            expect.objectContaining({
              adSetId: store2Campaign1NewAdSet.id,
              adSetType: AdSetType.new,
              summaries: [],
              statistics: expect.arrayContaining([
                expect.objectContaining({
                  createdForDay: new Date('2023-06-09').toISOString(),
                }),
                expect.objectContaining({
                  createdForDay: new Date('2023-06-10').toISOString(),
                }),
              ]),
            }),
            expect.objectContaining({
              adSetId: store2Campaign1ReturningAdSet.id,
              adSetType: AdSetType.returning,
              summaries: [],
              statistics: expect.arrayContaining([
                expect.objectContaining({
                  createdForDay: new Date('2023-06-11').toISOString(),
                }),
                expect.objectContaining({
                  createdForDay: new Date('2023-06-12').toISOString(),
                }),
              ]),
            }),
          ]),
        }),
      ])
    );
  });

  it('limits statistics to one per day', async () => {
    // given
    const group = await prisma.group.create({
      data: {
        ownerId: new ObjectID().toHexString(),
      },
    });

    const store = await prisma.store.create({
      data: {
        groupId: group.id,
        currency: 'USD',
      },
    });

    const campaign = await prisma.campaign.create({
      data: {
        storeId: store.id,
        name: 'Test Campaign',
        budget: '20000',
        status: CampaignStatus.active,
        paymentStatus: PaymentStatus.done,
      },
    });

    const newAdSet = await prisma.adSet.create({
      data: {
        campaignId: campaign.id,
        adSetType: AdSetType.new,
        remoteId: 'test-new-ad-set',
      },
    });

    const redundantDate = getUniqueDate(new Date('2023-05-01 02:00:00'));

    await documentClient
      .batchWrite({
        RequestItems: {
          [TABLE_NAME]: [
            {
              PutRequest: {
                Item: {
                  adSetId: newAdSet.id,
                  createdForDay: getUniqueDate(new Date('2023-05-02 00:00:00')),
                  conversion: 5,
                  customerBase: 30,
                  revenue: 3000,
                  type: AdSetType.new,
                  social: [
                    {
                      adViews: 6,
                      reach: 20,
                      budgetSpent: 20,
                      ages: [
                        {
                          name: '18-20',
                          amount: 5,
                        },
                        {
                          name: '20-25',
                          amount: 15,
                        },
                      ],
                      reactions: 6,
                      genders: [
                        {
                          name: 'male',
                          amount: 5,
                        },
                        {
                          name: 'female',
                          amount: 6,
                        },
                        {
                          name: 'unknown',
                          amount: 2,
                        },
                      ],
                      platform: SocialType.facebook,
                      platforms: [
                        {
                          name: 'facebook',
                          amount: 100,
                        },
                        {
                          name: 'instagram',
                          amount: 1000,
                        },
                      ],
                    },
                  ],
                },
              },
            },
            {
              PutRequest: {
                Item: {
                  adSetId: newAdSet.id,
                  createdForDay: getUniqueDate(new Date('2023-05-01 00:00:00')),
                  conversion: 2,
                  customerBase: 20,
                  revenue: 2000,
                  type: AdSetType.new,
                  social: [
                    {
                      adViews: 3,
                      reach: 15,
                      budgetSpent: 20,
                      ages: [
                        {
                          name: '18-20',
                          amount: 3,
                        },
                        {
                          name: '20-25',
                          amount: 12,
                        },
                      ],
                      reactions: 6,
                      genders: [
                        {
                          name: 'male',
                          amount: 2,
                        },
                        {
                          name: 'female',
                          amount: 3,
                        },
                        {
                          name: 'unknown',
                          amount: 1,
                        },
                      ],
                      platform: SocialType.facebook,
                      platforms: [
                        {
                          name: 'facebook',
                          amount: 100,
                        },
                        {
                          name: 'instagram',
                          amount: 1000,
                        },
                      ],
                    },
                  ],
                },
              },
            },
            {
              PutRequest: {
                Item: {
                  adSetId: newAdSet.id,
                  createdForDay: redundantDate,
                  conversion: 5,
                  customerBase: 30,
                  revenue: 3000,
                  type: AdSetType.new,
                  social: [
                    {
                      adViews: 6,
                      reach: 20,
                      budgetSpent: 20,
                      ages: [
                        {
                          name: '18-20',
                          amount: 5,
                        },
                        {
                          name: '20-25',
                          amount: 15,
                        },
                      ],
                      reactions: 6,
                      genders: [
                        {
                          name: 'male',
                          amount: 5,
                        },
                        {
                          name: 'female',
                          amount: 6,
                        },
                        {
                          name: 'unknown',
                          amount: 2,
                        },
                      ],
                      platform: SocialType.facebook,
                      platforms: [
                        {
                          name: 'facebook',
                          amount: 100,
                        },
                        {
                          name: 'instagram',
                          amount: 1000,
                        },
                      ],
                    },
                  ],
                },
              },
            },
          ],
        },
      })
      .promise();

    // when
    const result = await getGroupStatistics(
      {
        arguments: { groupId: group.id },
        identity: {
          claims: {
            sub: 'some-claims-sub',
          },
        },
      },
      context,
      callback,
      prisma,
      documentClient
    );

    // then
    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          storeId: store.id,
          campaignId: campaign.id,
          adSetsStatistics: expect.arrayContaining([
            expect.objectContaining({
              adSetId: newAdSet.id,
              adSetType: AdSetType.new,
              summaries: [],
              statistics: expect.arrayContaining([
                expect.objectContaining({
                  createdForDay: expect.stringContaining('2023-05-02 00:00:00'),
                }),
                expect.objectContaining({
                  createdForDay: redundantDate,
                }),
              ]),
            }),
          ]),
        }),
      ])
    );
  });
});
