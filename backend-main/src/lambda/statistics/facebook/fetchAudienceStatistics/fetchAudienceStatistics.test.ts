/* eslint-disable @typescript-eslint/no-explicit-any */
import { Context } from 'aws-lambda';
import {
  AdSetType,
  AudienceFilterType,
  AudienceIntegrationType,
  CampaignStatus,
  PaymentStatus,
} from '@utils/prisma';

import facebookClient, { fixtures } from '@utils/facebook-client';
jest.mock('@utils/facebook-client');

import {
  FetchAudienceStatisticsEvent,
  handler as fetchAudienceStatistics,
} from './';

import { ZodError } from 'zod';

describe('fetchAudienceStatistics', () => {
  const context = {} as Context;
  const callback = jest.fn();

  const staticMockedClient = facebookClient();

  beforeEach(() => {
    jest.resetAllMocks();
  });

  it('should return fetched statistics', async () => {
    // given
    const event = {
      arguments: {
        date: '2022-12-17',
        campaign: {
          id: 'campaign-id',
          remoteId: 'campaign-remote-id',
          budget: '200',
          storeId: 'store-id',
          status: CampaignStatus.active,
          name: 'Campaign Name',
          paymentStatus: PaymentStatus.done,
          adSets: [
            {
              adSetType: AdSetType.new,
              id: 'adSetId1',
              remoteId: 'ad-set-remote-id',
              content: [],
              storeAudiences: [],
              sharedAudiences: [
                {
                  id: 'audience-id',
                  remoteId: 'audience-remote-id',
                  name: 'Shared Audience',
                  filterType: AudienceFilterType.state,
                  filterValue: 'FL',
                  integrations: [
                    {
                      type: AudienceIntegrationType.facebook,
                      remoteId: 'audience-remote-id',
                    },
                  ],
                  createdAt: new Date('2022-12-17'),
                  updatedAt: new Date('2022-12-17'),
                },
              ],
            },
          ],
        },
      },
    };

    (staticMockedClient.getAdSetInsight as jest.Mock<any, any>)
      .mockResolvedValueOnce(
        fixtures.insights.getAdSetInsightAgeAndGenderSuccess
      )
      .mockResolvedValueOnce(fixtures.insights.getAdSetInsightPlatformSuccess);

    // when
    const result = await fetchAudienceStatistics(event, context, callback);

    // then
    expect(result).toEqual([
      {
        adSetId: 'adSetId1',
        createdForDay: new Date('2022-12-17').toISOString(),
        customerBase: 1301,
        social: [
          {
            reach: 1301,
            reactions: 9,
            adViews: 1306,
            platform: 'facebook',
            platforms: [
              {
                amount: 8458,
                name: 'facebook',
              },
              {
                amount: 3135,
                name: 'instagram',
              },
            ],
            budgetSpent: 312,
            ages: [
              {
                amount: 199,
                name: '18-24',
              },
              {
                amount: 209,
                name: '25-34',
              },
              {
                amount: 239,
                name: '35-44',
              },
              {
                amount: 263,
                name: '45-54',
              },
              {
                amount: 248,
                name: '55-64',
              },
              {
                amount: 143,
                name: '65+',
              },
            ],
            genders: [
              {
                amount: 339,
                name: 'female',
              },
              {
                amount: 948,
                name: 'male',
              },
              {
                amount: 14,
                name: 'unknown',
              },
            ],
          },
        ],
      },
    ]);
  });

  it('should combine multiple audiences', async () => {
    const event = {
      arguments: {
        date: '2022-12-17',
        campaign: {
          id: 'campaign-id',
          remoteId: 'campaign-remote-id',
          budget: '200',
          storeId: 'store-id',
          status: CampaignStatus.active,
          name: 'Campaign Name',
          paymentStatus: PaymentStatus.done,
          adSets: [
            {
              adSetType: AdSetType.new,
              id: 'adSetId1',
              remoteId: 'ad-set-remote-id',
              content: [],
              storeAudiences: [],
              sharedAudiences: [
                {
                  id: 'audience-id',
                  remoteId: 'audience-remote-id',
                  name: 'Shared Audience',
                  filterType: AudienceFilterType.state,
                  filterValue: 'FL',
                  integrations: [
                    {
                      type: AudienceIntegrationType.facebook,
                      remoteId: 'audience-remote-id',
                    },
                  ],
                  createdAt: new Date('2022-12-17'),
                  updatedAt: new Date('2022-12-17'),
                },
              ],
            },
            {
              adSetType: AdSetType.new,
              id: 'adSetId2',
              remoteId: 'ad-set-remote-id',
              content: [],
              sharedAudiences: [],
              storeAudiences: [
                {
                  id: 'audience-id',
                  remoteId: 'audience-remote-id',
                  name: 'Shared Audience',
                  storeId: 'store-id',
                  integrations: [
                    {
                      type: AudienceIntegrationType.facebook,
                      remoteId: 'audience-remote-id',
                    },
                  ],
                  createdAt: new Date('2022-12-17'),
                  updatedAt: new Date('2022-12-17'),
                },
              ],
            },
          ],
        },
      },
    };
    (staticMockedClient.getAdSetInsight as jest.Mock<any, any>)
      .mockReturnValueOnce(fixtures.insights.getAdSetInsightAgeAndGenderSuccess)
      .mockReturnValueOnce(fixtures.insights.getAdSetInsightAgeAndGenderSuccess)
      .mockReturnValueOnce(fixtures.insights.getAdSetInsightPlatformSuccess)
      .mockReturnValueOnce(fixtures.insights.getAdSetInsightPlatformSuccess);
    // when
    const result = await fetchAudienceStatistics(event, context, callback);

    // then
    expect(staticMockedClient.getAdSetInsight).toBeCalledTimes(4);
    expect(result).toEqual([
      {
        adSetId: 'adSetId1',
        createdForDay: new Date('2022-12-17').toISOString(),
        customerBase: 1301,
        social: [
          {
            reach: 1301,
            reactions: 9,
            adViews: 1306,
            platform: 'facebook',
            platforms: [
              {
                amount: 8458,
                name: 'facebook',
              },
              {
                amount: 3135,
                name: 'instagram',
              },
            ],
            budgetSpent: 312,
            ages: [
              {
                amount: 199,
                name: '18-24',
              },
              {
                amount: 209,
                name: '25-34',
              },
              {
                amount: 239,
                name: '35-44',
              },
              {
                amount: 263,
                name: '45-54',
              },
              {
                amount: 248,
                name: '55-64',
              },
              {
                amount: 143,
                name: '65+',
              },
            ],
            genders: [
              {
                amount: 339,
                name: 'female',
              },
              {
                amount: 948,
                name: 'male',
              },
              {
                amount: 14,
                name: 'unknown',
              },
            ],
          },
        ],
      },
      {
        adSetId: 'adSetId2',
        createdForDay: new Date('2022-12-17').toISOString(),
        customerBase: 1301,
        social: [
          {
            reach: 1301,
            reactions: 9,
            adViews: 1306,
            platform: 'facebook',
            platforms: [
              {
                amount: 8458,
                name: 'facebook',
              },
              {
                amount: 3135,
                name: 'instagram',
              },
            ],
            budgetSpent: 312,
            ages: [
              {
                amount: 199,
                name: '18-24',
              },
              {
                amount: 209,
                name: '25-34',
              },
              {
                amount: 239,
                name: '35-44',
              },
              {
                amount: 263,
                name: '45-54',
              },
              {
                amount: 248,
                name: '55-64',
              },
              {
                amount: 143,
                name: '65+',
              },
            ],
            genders: [
              {
                amount: 339,
                name: 'female',
              },
              {
                amount: 948,
                name: 'male',
              },
              {
                amount: 14,
                name: 'unknown',
              },
            ],
          },
        ],
      },
    ]);
  });

  it('should return empty statistic, if statistics are empty', async () => {
    // given
    const event = {
      arguments: {
        date: '2022-12-17',
        campaign: {
          id: 'campaign-id',
          remoteId: 'campaign-remote-id',
          budget: '200',
          storeId: 'store-id',
          status: CampaignStatus.active,
          name: 'Campaign Name',
          paymentStatus: PaymentStatus.done,
          adSets: [
            {
              adSetType: AdSetType.new,
              id: 'adSetId1',
              remoteId: 'ad-set-remote-id',
              content: [],
              storeAudiences: [],
              sharedAudiences: [
                {
                  id: 'audience-id',
                  remoteId: 'audience-remote-id',
                  name: 'Shared Audience',
                  filterType: AudienceFilterType.state,
                  filterValue: 'FL',
                  integrations: [
                    {
                      type: AudienceIntegrationType.facebook,
                      remoteId: 'audience-remote-id',
                    },
                  ],
                  createdAt: new Date('2022-12-17'),
                  updatedAt: new Date('2022-12-17'),
                },
              ],
            },
          ],
        },
      },
    };
    (staticMockedClient.getAdSetInsight as jest.Mock<any, any>)
      .mockResolvedValue(fixtures.insights.getAdSetInsightEmpty)
      .mockResolvedValue(fixtures.insights.getAdSetInsightEmpty);

    // when
    const result = await fetchAudienceStatistics(event, context, callback);

    // then
    expect(result).toEqual([
      {
        adSetId: 'adSetId1',
        createdForDay: new Date('2022-12-17').toISOString(),
        customerBase: 0,
        social: [
          {
            adViews: 0,
            ages: [],
            budgetSpent: 0,
            genders: [],
            platform: 'facebook',
            platforms: [],
            reach: 0,
            reactions: 0,
          },
        ],
      },
    ]);
  });

  it('should return empty array, if ad sets are empty', async () => {
    // given
    const event = {
      arguments: {
        date: '2022-12-17',
        campaign: {
          id: 'campaign-id',
          remoteId: 'campaign-remote-id',
          budget: '200',
          storeId: 'store-id',
          status: CampaignStatus.active,
          name: 'Campaign Name',
          paymentStatus: PaymentStatus.done,
          adSets: [],
        },
      },
    };

    // when
    const result = await fetchAudienceStatistics(event, context, callback);

    // then
    expect(result).toEqual([]);
  });

  it('should throw an error, if campaign is missing', async () => {
    // given
    const event = {
      arguments: {
        date: '2022-12-17',
      },
    } as FetchAudienceStatisticsEvent;

    // when
    await fetchAudienceStatistics(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.any(ZodError),
      expect.anything()
    );
  });

  it('should throw an error, if date is missing', async () => {
    // given
    const event = {
      arguments: {
        date: null as unknown,
        campaign: {
          id: 'campaign-id',
          remoteId: 'campaign-remote-id',
          budget: '200',
          storeId: 'store-id',
          status: CampaignStatus.active,
          name: 'Campaign Name',
          paymentStatus: PaymentStatus.done,
          adSets: [
            {
              adSetType: AdSetType.new,
              id: 'adSetId1',
              remoteId: 'ad-set-remote-id',
              content: [],
              storeAudiences: [],
              sharedAudiences: [
                {
                  id: 'audience-id',
                  remoteId: 'audience-remote-id',
                  name: 'Shared Audience',
                  filterType: AudienceFilterType.state,
                  filterValue: 'FL',
                  integrations: [
                    {
                      type: AudienceIntegrationType.facebook,
                      remoteId: 'audience-remote-id',
                    },
                  ],
                  createdAt: new Date('2022-12-17'),
                  updatedAt: new Date('2022-12-17'),
                },
              ],
            },
          ],
        },
      },
    };

    // when
    await fetchAudienceStatistics(
      event as FetchAudienceStatisticsEvent,
      context,
      callback
    );

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Date not found!'),
      }),
      expect.anything()
    );
  });
});
