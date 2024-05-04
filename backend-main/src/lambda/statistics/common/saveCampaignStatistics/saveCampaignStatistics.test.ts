import { ZodError } from 'zod';
import { Context } from 'aws-lambda';
import { AdSetType, SocialType } from '@utils/prisma';
import { DocumentClient, getClient } from '@utils/dynamo-db-client';

jest.mock('@utils/dynamo-db-client');

const tableName = 'CampaignStatisticsV3';
process.env.TABLE_NAME = tableName;

import {
  handler as saveCampaignStatistics,
  SaveCampaignStatisticsEvent,
} from './';
import { format } from 'date-fns';

describe('saveCampaignStatistics', () => {
  const context = {} as Context;
  const callback = jest.fn();
  const createdForDay = format(
    new Date('2022-12-17'),
    'yyyy-MM-dd HH:mm:ss.SSS',
    {}
  );
  let client: DocumentClient;

  beforeAll(async () => {
    client = getClient();
  });

  afterEach(() => jest.resetAllMocks());

  afterAll(() => {
    delete process.env.TABLE_NAME;
  });

  it('should return saved campaign statistics', async () => {
    // given
    const adSetId = `ad-set-id-${Math.random()}`;
    const event = {
      arguments: {
        socialStatistics: [
          {
            adSetId,
            createdForDay,
            customerBase: 520,
            social: [
              {
                reach: 1000,
                reactions: 31,
                adViews: 1002,
                platform: SocialType.facebook,
                platforms: [{ name: 'facebook', amount: 404 }],
                genders: [
                  {
                    name: 'male',
                    amount: 200,
                  },
                  {
                    name: 'female',
                    amount: 204,
                  },
                ],
                ages: [
                  { name: '18-20', amount: 150 },
                  { name: '20-25', amount: 200 },
                ],
                budgetSpent: 20,
              },
            ],
          },
        ],
        commercialStatistics: [
          {
            adSetId,
            type: AdSetType.new,
            revenue: 20000,
            conversion: 12,
          },
        ],
      },
    };
    // when
    const result = await saveCampaignStatistics(
      event,
      context,
      callback,
      client
    );
    // then
    expect(result).toEqual(
      expect.arrayContaining([
        {
          adSetId,
          summaries: [],
          type: AdSetType.new,
          revenue: 20000,
          conversion: 12,
          customerBase: 520,
          createdForDay: expect.stringContaining('2022-12-17'),
          social: [
            {
              reach: 1000,
              reactions: 31,
              adViews: 1002,
              platform: 'facebook',
              platforms: [{ name: 'facebook', amount: 404 }],
              genders: [
                {
                  name: 'male',
                  amount: 200,
                },
                {
                  name: 'female',
                  amount: 204,
                },
              ],
              ages: [
                { name: '18-20', amount: 150 },
                { name: '20-25', amount: 200 },
              ],
              budgetSpent: 20,
            },
          ],
        },
      ])
    );
  });

  it('should save retrieveable pos data for campaign', async () => {
    // given

    const adSetId = `ad-set-id-${Math.random()}`;
    const event = {
      arguments: {
        socialStatistics: [
          {
            adSetId,
            createdForDay,
            customerBase: 520,
            social: [
              {
                reach: 1000,
                reactions: 31,
                adViews: 1002,
                platform: SocialType.facebook,
                platforms: [{ name: 'facebook', amount: 404 }],
                genders: [
                  {
                    name: 'male',
                    amount: 200,
                  },
                  {
                    name: 'female',
                    amount: 204,
                  },
                ],
                ages: [
                  { name: '18-20', amount: 150 },
                  { name: '20-25', amount: 200 },
                ],
                budgetSpent: 20,
              },
            ],
          },
        ],
        commercialStatistics: [
          {
            adSetId,
            type: AdSetType.new,
            revenue: 20000,
            conversion: 12,
          },
        ],
      },
    };

    // when
    await saveCampaignStatistics(event, context, callback, client);

    // then
    const data = await client
      .query({
        TableName: tableName,
        KeyConditions: {
          adSetId: {
            ComparisonOperator: 'EQ',
            AttributeValueList: [adSetId],
          },
        },
      })
      .promise();

    expect(data.Items).toEqual(
      expect.arrayContaining([
        {
          adSetId,
          summaries: [],
          type: AdSetType.new,
          revenue: 20000,
          conversion: 12,
          customerBase: 520,
          createdForDay: expect.stringContaining('2022-12-17'),
          social: [
            {
              reach: 1000,
              reactions: 31,
              adViews: 1002,
              platform: 'facebook',
              platforms: [{ name: 'facebook', amount: 404 }],
              genders: [
                {
                  name: 'male',
                  amount: 200,
                },
                {
                  name: 'female',
                  amount: 204,
                },
              ],
              ages: [
                { name: '18-20', amount: 150 },
                { name: '20-25', amount: 200 },
              ],
              budgetSpent: 20,
            },
          ],
        },
      ])
    );
  });

  it('should save statistics for the already existing ad set, but with different data ', async () => {
    // given
    const adSetId = `ad-set-id-${Math.random()}`;
    await client
      .put({
        TableName: tableName,
        Item: {
          adSetId,
          summaries: [],
          type: AdSetType.new,
          revenue: 20000,
          conversion: 12,
          customerBase: 520,
          createdForDay: '2022-12-17 01:00:00.000',
          social: [
            {
              reach: 1000,
              reactions: 31,
              adViews: 1002,
              platform: SocialType.facebook,
              platforms: [{ name: 'facebook', amount: 404 }],
              genders: [
                {
                  name: 'male',
                  amount: 200,
                },
                {
                  name: 'female',
                  amount: 204,
                },
              ],
              ages: [
                { name: '18-20', amount: 150 },
                { name: '20-25', amount: 200 },
              ],
              budgetSpent: 20,
            },
          ],
        },
      })
      .promise();

    const event = {
      arguments: {
        socialStatistics: [
          {
            adSetId,
            createdForDay: new Date('2022-12-17').toISOString(),
            customerBase: 520,
            social: [
              {
                reach: 1000,
                reactions: 31,
                adViews: 1002,
                platform: SocialType.facebook,
                platforms: [{ name: 'facebook', amount: 404 }],
                genders: [
                  {
                    name: 'male',
                    amount: 200,
                  },
                  {
                    name: 'female',
                    amount: 204,
                  },
                ],
                ages: [
                  { name: '18-20', amount: 150 },
                  { name: '20-25', amount: 200 },
                ],
                budgetSpent: 20,
              },
            ],
          },
        ],
        commercialStatistics: [
          {
            adSetId,
            type: AdSetType.new,
            revenue: 20000,
            conversion: 12,
          },
        ],
      },
    };

    // when
    await saveCampaignStatistics(event, context, callback, client);

    // then
    const data = await client
      .query({
        TableName: tableName,
        KeyConditions: {
          adSetId: {
            ComparisonOperator: 'EQ',
            AttributeValueList: [adSetId],
          },
        },
      })
      .promise();

    expect(data.Count).toEqual(2);
  });

  it('should save multiple adSets', async () => {
    // given
    const adSetId1 = `ad-set-1-id-${Math.random()}`;
    const adSetId2 = `ad-set-2-id-${Math.random()}`;
    const event = {
      arguments: {
        socialStatistics: [
          {
            adSetId: adSetId1,
            createdForDay,
            customerBase: 520,
            social: [
              {
                reach: 1000,
                reactions: 31,
                adViews: 1002,
                platform: SocialType.facebook,
                platforms: [{ name: 'facebook', amount: 404 }],
                genders: [
                  {
                    name: 'male',
                    amount: 200,
                  },
                  {
                    name: 'female',
                    amount: 204,
                  },
                ],
                ages: [
                  { name: '18-20', amount: 150 },
                  { name: '20-25', amount: 200 },
                ],
                budgetSpent: 20,
              },
            ],
          },
          {
            adSetId: adSetId2,
            createdForDay: new Date('2022-12-17').toISOString(),
            customerBase: 300,
            social: [
              {
                reach: 567,
                reactions: 15,
                adViews: 573,
                platform: SocialType.facebook,
                platforms: [{ name: 'facebook', amount: 404 }],
                genders: [
                  {
                    name: 'male',
                    amount: 123,
                  },
                  {
                    name: 'female',
                    amount: 115,
                  },
                ],
                ages: [
                  { name: '18-20', amount: 75 },
                  { name: '20-25', amount: 90 },
                ],
                budgetSpent: 10,
              },
            ],
          },
        ],
        commercialStatistics: [
          {
            adSetId: adSetId1,
            type: AdSetType.new,
            revenue: 20000,
            conversion: 12,
          },
          {
            adSetId: adSetId2,
            type: AdSetType.returning,
            revenue: 12300,
            conversion: 5,
          },
        ],
      },
    };

    // when
    const results = await saveCampaignStatistics(
      event,
      context,
      callback,
      client
    );

    // then
    expect(results).toEqual(
      expect.arrayContaining([
        {
          adSetId: adSetId1,
          summaries: [],
          type: AdSetType.new,
          revenue: 20000,
          conversion: 12,
          customerBase: 520,
          createdForDay: expect.stringContaining('2022-12-17'),
          social: [
            {
              reach: 1000,
              reactions: 31,
              adViews: 1002,
              platform: 'facebook',
              platforms: [{ name: 'facebook', amount: 404 }],
              genders: [
                {
                  name: 'male',
                  amount: 200,
                },
                {
                  name: 'female',
                  amount: 204,
                },
              ],
              ages: [
                { name: '18-20', amount: 150 },
                { name: '20-25', amount: 200 },
              ],
              budgetSpent: 20,
            },
          ],
        },
        {
          adSetId: adSetId2,
          summaries: [],
          type: AdSetType.returning,
          revenue: 12300,
          conversion: 5,
          customerBase: 300,
          createdForDay: expect.stringContaining('2022-12-17'),
          social: [
            {
              reach: 567,
              reactions: 15,
              adViews: 573,
              platform: 'facebook',
              platforms: [{ name: 'facebook', amount: 404 }],
              genders: [
                {
                  name: 'male',
                  amount: 123,
                },
                {
                  name: 'female',
                  amount: 115,
                },
              ],
              ages: [
                { name: '18-20', amount: 75 },
                { name: '20-25', amount: 90 },
              ],
              budgetSpent: 10,
            },
          ],
        },
      ])
    );
  });

  it('should ignore incomplete statistics (missing commercial or audience statistics)', async () => {
    // given
    const adSetId = `ad-set-id-${Math.random()}`;
    const event = {
      arguments: {
        socialStatistics: [
          {
            adSetId,
            createdForDay: new Date('2022-12-17').toISOString(),
            customerBase: 1200,
            social: [
              {
                reach: 1000,
                reactions: 31,
                adViews: 1002,
                platform: SocialType.facebook,
                platforms: [{ name: 'facebook', amount: 404 }],
                genders: [
                  {
                    name: 'male',
                    amount: 200,
                  },
                  {
                    name: 'female',
                    amount: 204,
                  },
                ],
                ages: [
                  { name: '18-20', amount: 150 },
                  { name: '20-25', amount: 200 },
                ],
                budgetSpent: 20,
              },
            ],
          },
        ],
        commercialStatistics: [],
      },
    };
    // when
    const result = await saveCampaignStatistics(
      event,
      context,
      callback,
      client
    );

    // then
    expect(result).toEqual([]);
  });

  it('should throw an error, when commercial statistics are missing', async () => {
    // given
    const adSetId = `ad-set-id-${Math.random()}`;
    const event = {
      arguments: {
        socialStatistics: [
          {
            adSetId,
            createdForDay: new Date('2022-12-17').toISOString(),
            customerBase: 2000,
            social: [
              {
                reach: 1000,
                reactions: 31,
                adViews: 1002,
                platforms: [{ name: 'facebook', amount: 404 }],
                genders: [
                  {
                    name: 'male',
                    amount: 200,
                  },
                  {
                    name: 'female',
                    amount: 204,
                  },
                ],
                ages: [
                  { name: '18-20', amount: 150 },
                  { name: '20-25', amount: 200 },
                ],
                budgetSpent: 20,
              },
            ],
          },
        ],
      },
    } as SaveCampaignStatisticsEvent;
    // when
    await saveCampaignStatistics(event, context, callback, client);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.any(ZodError),
      expect.anything()
    );
  });

  it('should throw an error, when social statistics are missing', async () => {
    // given
    const adSetId = `ad-set-id-${Math.random()}`;
    const event = {
      arguments: {
        commercialStatistics: [
          {
            adSetId,
            type: AdSetType.new,
            revenue: 20000,
            conversion: 12,
          },
        ],
      },
    } as SaveCampaignStatisticsEvent;

    // when
    await saveCampaignStatistics(event, context, callback, client);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.any(ZodError),
      expect.anything()
    );
  });
});
