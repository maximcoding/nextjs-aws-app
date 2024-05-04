/* eslint-disable @typescript-eslint/no-explicit-any */
import { Context } from 'aws-lambda';
import { AdSetType, CampaignStatus, PaymentStatus } from '@utils/prisma';

jest.mock('@utils/facebook-client');
import facebookClient, { fixtures } from '@utils/facebook-client';

import { handler as fetchSummaries } from '.';

describe('fetchAudienceStatistics', () => {
  const context = {} as Context;
  const callback = jest.fn();

  const staticMockedClient = facebookClient();

  beforeEach(() => {
    jest.resetAllMocks();
  });

  it('should return fetched statistics for every range (1, 7, 14 and 30 days)', async () => {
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
              sharedAudiences: [],
            },
          ],
        },
      },
    };
    (
      staticMockedClient.getAdSetSummary as jest.Mock<any, any>
    ).mockResolvedValue(fixtures.insights.getAdSetSummarySuccess);

    // when
    const result = await fetchSummaries(event, context, callback);

    // then
    expect(result).toEqual([
      {
        adSetId: 'adSetId1',
        rangeType: '1-day',
        previousScope: {
          reach: 24955,
          reactions: 21,
          adViews: 35334,
        },
        currentScope: {
          reach: 24955,
          reactions: 21,
          adViews: 35334,
        },
      },
      {
        adSetId: 'adSetId1',
        rangeType: '7-days',
        previousScope: {
          reach: 24955,
          reactions: 21,
          adViews: 35334,
        },
        currentScope: {
          reach: 24955,
          reactions: 21,
          adViews: 35334,
        },
      },
      {
        adSetId: 'adSetId1',
        rangeType: '14-days',
        previousScope: {
          reach: 24955,
          reactions: 21,
          adViews: 35334,
        },
        currentScope: {
          reach: 24955,
          reactions: 21,
          adViews: 35334,
        },
      },
      {
        adSetId: 'adSetId1',
        rangeType: '30-days',
        previousScope: {
          reach: 24955,
          reactions: 21,
          adViews: 35334,
        },
        currentScope: {
          reach: 24955,
          reactions: 21,
          adViews: 35334,
        },
      },
    ]);
  });

  it('should return fetched statistics for all ad sets ', async () => {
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
              sharedAudiences: [],
            },
            {
              adSetType: AdSetType.returning,
              id: 'adSetId2',
              remoteId: 'ad-set-remote-id2',
              content: [],
              storeAudiences: [],
              sharedAudiences: [],
            },
          ],
        },
      },
    };
    (
      staticMockedClient.getAdSetSummary as jest.Mock<any, any>
    ).mockResolvedValue(fixtures.insights.getAdSetSummarySuccess);

    // when
    const result = await fetchSummaries(event, context, callback);

    // then
    expect(result).toEqual([
      {
        adSetId: 'adSetId1',
        rangeType: '1-day',
        previousScope: {
          reach: 24955,
          reactions: 21,
          adViews: 35334,
        },
        currentScope: {
          reach: 24955,
          reactions: 21,
          adViews: 35334,
        },
      },
      {
        adSetId: 'adSetId1',
        rangeType: '7-days',
        previousScope: {
          reach: 24955,
          reactions: 21,
          adViews: 35334,
        },
        currentScope: {
          reach: 24955,
          reactions: 21,
          adViews: 35334,
        },
      },
      {
        adSetId: 'adSetId1',
        rangeType: '14-days',
        previousScope: {
          reach: 24955,
          reactions: 21,
          adViews: 35334,
        },
        currentScope: {
          reach: 24955,
          reactions: 21,
          adViews: 35334,
        },
      },
      {
        adSetId: 'adSetId1',
        rangeType: '30-days',
        previousScope: {
          reach: 24955,
          reactions: 21,
          adViews: 35334,
        },
        currentScope: {
          reach: 24955,
          reactions: 21,
          adViews: 35334,
        },
      },
      {
        adSetId: 'adSetId2',
        rangeType: '1-day',
        previousScope: {
          reach: 24955,
          reactions: 21,
          adViews: 35334,
        },
        currentScope: {
          reach: 24955,
          reactions: 21,
          adViews: 35334,
        },
      },
      {
        adSetId: 'adSetId2',
        rangeType: '7-days',
        previousScope: {
          reach: 24955,
          reactions: 21,
          adViews: 35334,
        },
        currentScope: {
          reach: 24955,
          reactions: 21,
          adViews: 35334,
        },
      },
      {
        adSetId: 'adSetId2',
        rangeType: '14-days',
        previousScope: {
          reach: 24955,
          reactions: 21,
          adViews: 35334,
        },
        currentScope: {
          reach: 24955,
          reactions: 21,
          adViews: 35334,
        },
      },
      {
        adSetId: 'adSetId2',
        rangeType: '30-days',
        previousScope: {
          reach: 24955,
          reactions: 21,
          adViews: 35334,
        },
        currentScope: {
          reach: 24955,
          reactions: 21,
          adViews: 35334,
        },
      },
    ]);
  });

  it('should set previous scope ad null, and current scope should be zeroed on default', async () => {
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
              sharedAudiences: [],
            },
          ],
        },
      },
    };
    (
      staticMockedClient.getAdSetSummary as jest.Mock<any, any>
    ).mockResolvedValue(fixtures.insights.getAdSetSummaryEmpty);

    // when
    const result = await fetchSummaries(event, context, callback);

    // then
    expect(result).toEqual([
      {
        adSetId: 'adSetId1',
        rangeType: '1-day',
        previousScope: null,
        currentScope: {
          reach: 0,
          reactions: 0,
          adViews: 0,
        },
      },
      {
        adSetId: 'adSetId1',
        rangeType: '7-days',
        previousScope: null,
        currentScope: {
          reach: 0,
          reactions: 0,
          adViews: 0,
        },
      },
      {
        adSetId: 'adSetId1',
        rangeType: '14-days',
        previousScope: null,
        currentScope: {
          reach: 0,
          reactions: 0,
          adViews: 0,
        },
      },
      {
        adSetId: 'adSetId1',
        rangeType: '30-days',
        previousScope: null,
        currentScope: {
          reach: 0,
          reactions: 0,
          adViews: 0,
        },
      },
    ]);
  });

  it('returns zero as reactions if actions are missing in FB response', async () => {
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
              sharedAudiences: [],
            },
          ],
        },
      },
    };
    (
      staticMockedClient.getAdSetSummary as jest.Mock<any, any>
    ).mockResolvedValue(fixtures.insights.getAdSetSummaryActionsMissing);

    // when
    const result = await fetchSummaries(event, context, callback);

    // then
    expect(result).toEqual([
      {
        adSetId: 'adSetId1',
        rangeType: '1-day',
        previousScope: {
          reach: 24955,
          reactions: 0,
          adViews: 35334,
        },
        currentScope: {
          reach: 24955,
          reactions: 0,
          adViews: 35334,
        },
      },
      {
        adSetId: 'adSetId1',
        rangeType: '7-days',
        previousScope: {
          reach: 24955,
          reactions: 0,
          adViews: 35334,
        },
        currentScope: {
          reach: 24955,
          reactions: 0,
          adViews: 35334,
        },
      },
      {
        adSetId: 'adSetId1',
        rangeType: '14-days',
        previousScope: {
          reach: 24955,
          reactions: 0,
          adViews: 35334,
        },
        currentScope: {
          reach: 24955,
          reactions: 0,
          adViews: 35334,
        },
      },
      {
        adSetId: 'adSetId1',
        rangeType: '30-days',
        previousScope: {
          reach: 24955,
          reactions: 0,
          adViews: 35334,
        },
        currentScope: {
          reach: 24955,
          reactions: 0,
          adViews: 35334,
        },
      },
    ]);
  });
});
