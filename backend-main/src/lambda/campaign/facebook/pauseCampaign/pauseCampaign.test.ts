import { AdSetType, CampaignStatus, PaymentStatus } from '@utils/prisma';
import { Context } from 'aws-lambda';

const facebookMock = {
  pauseCampaign: jest.fn(),
  pauseAdSets: jest.fn(),
};

jest.mock('@utils/facebook-client', () => () => facebookMock);

import { handler as pauseCampaign } from '.';

describe('facebook pauseCampaign', () => {
  const callback = jest.fn();

  const context = {} as Context;

  beforeEach(() => jest.resetAllMocks());

  it('should return true, if pause was successful', async () => {
    // given
    const event = {
      arguments: {
        campaign: {
          id: 'campaign-id',
          remoteId: 'remote-campaign-id',
          name: 'Test campaign',
          budget: '400',
          storeId: 'store-id',
          adSets: [
            {
              id: 'ad-set-id-1',
              remoteId: 'remote-ad-set-id-1',
              content: [],
              adSetType: AdSetType.new,
            },
            {
              id: 'ad-set-id-2',
              remoteId: 'remote-ad-set-id-2',
              content: [],
              adSetType: AdSetType.returning,
            },
          ],
          status: CampaignStatus.paused,
          paymentId: 'payment-id',
          paymentStatus: PaymentStatus.incomplete,
          shouldPauseFacebookCampaign: false,
        },
      },
    };
    facebookMock.pauseCampaign.mockResolvedValueOnce({
      data: {
        success: true,
      },
    });
    facebookMock.pauseAdSets.mockResolvedValueOnce({
      data: [
        {
          success: true,
        },
      ],
    });

    // when
    const result = await pauseCampaign(event, context, callback);

    // then
    expect(result).toEqual(true);
  });

  it('should throw an error, if campaign is missing remote id', async () => {
    // given
    const event = {
      arguments: {
        campaign: {
          id: 'campaign-id',
          remoteId: null,
          name: 'Test campaign',
          budget: '400',
          storeId: 'store-id',
          adSets: [
            {
              id: 'ad-set-id-1',
              remoteId: 'remote-ad-set-id-1',
              content: [],
              adSetType: AdSetType.new,
            },
            {
              id: 'ad-set-id-2',
              remoteId: 'remote-ad-set-id-2',
              content: [],
              adSetType: AdSetType.returning,
            },
          ],
          status: CampaignStatus.paused,
          paymentId: 'payment-id',
          paymentStatus: PaymentStatus.incomplete,
          shouldPauseFacebookCampaign: false,
        },
      },
    };

    // when
    await pauseCampaign(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Missing remote id'),
      }),
      expect.anything()
    );
  });

  it('should throw an error, if campaign activation failed', async () => {
    // given
    const event = {
      arguments: {
        campaign: {
          id: 'campaign-id',
          remoteId: 'campaign-remote-id',
          name: 'Test campaign',
          budget: '400',
          storeId: 'store-id',
          adSets: [
            {
              id: 'ad-set-id-1',
              remoteId: 'remote-ad-set-id-1',
              content: [],
              adSetType: AdSetType.new,
            },
            {
              id: 'ad-set-id-2',
              remoteId: 'remote-ad-set-id-2',
              content: [],
              adSetType: AdSetType.returning,
            },
          ],
          status: CampaignStatus.paused,
          paymentId: 'payment-id',
          paymentStatus: PaymentStatus.incomplete,
          shouldPauseFacebookCampaign: false,
        },
      },
    };
    facebookMock.pauseCampaign.mockRejectedValueOnce(new Error('D`oh'));

    // when
    await pauseCampaign(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('D`oh'),
      }),
      expect.anything()
    );
  });

  it('should throw an error, if campaign audiences are missing', async () => {
    // given
    const event = {
      arguments: {
        campaign: {
          id: 'campaign-id',
          remoteId: 'campaign-remote-id',
          name: 'Test campaign',
          budget: '400',
          storeId: 'store-id',
          audiences: [],
          status: CampaignStatus.paused,
          paymentId: 'payment-id',
          paymentStatus: PaymentStatus.incomplete,
          shouldPauseFacebookCampaign: false,
        },
      },
    };

    // when
    await pauseCampaign(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Campaign is missing ad sets'),
      }),
      expect.anything()
    );
  });
});
