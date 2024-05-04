import { CampaignStatus, PaymentStatus } from '@utils/prisma';
import { Context } from 'aws-lambda';

const facebookMock = {
  updateCampaignBudget: jest.fn(),
};

jest.mock('@utils/facebook-client', () => () => facebookMock);

import { AdjustCampaignBudgetEvent, handler as adjustCampaignBudget } from '.';

describe('facebook adjustCampaignBudget', () => {
  const callback = jest.fn();

  const context = {} as Context;

  beforeEach(() => jest.resetAllMocks());

  it('should return true, if campaign update was successful', async () => {
    // given
    const event = {
      arguments: {
        budget: '450000',
        serviceFee: '4500',
        campaign: {
          id: 'campaign-id',
          remoteId: 'remote-campaign-id',
          name: 'Test campaign',
          budget: '400',
          storeId: 'store-id',
          status: CampaignStatus.paused,
          paymentId: 'payment-id',
          paymentStatus: PaymentStatus.incomplete,
          shouldPauseFacebookCampaign: false,
        },
      },
    };
    facebookMock.updateCampaignBudget.mockResolvedValueOnce({ success: true });

    // when
    const result = await adjustCampaignBudget(event, context, callback);

    // then
    expect(result).toEqual(true);
  });

  it('should properly calculate campaign budget', async () => {
    // given
    const event = {
      arguments: {
        budget: '450000',
        serviceFee: '4500',
        campaign: {
          id: 'campaign-id',
          remoteId: 'remote-campaign-id',
          name: 'Test campaign',
          budget: '400',
          storeId: 'store-id',
          status: CampaignStatus.paused,
          paymentId: 'payment-id',
          paymentStatus: PaymentStatus.incomplete,
          shouldPauseFacebookCampaign: false,
        },
      },
    };

    // when
    await adjustCampaignBudget(event, context, callback);

    // then
    expect(facebookMock.updateCampaignBudget).toHaveBeenCalledWith({
      campaignId: 'remote-campaign-id',
      dailyBudget: '7425',
    });
  });

  it('should throw an error, if required properties are missing', async () => {
    // given
    const event = {
      arguments: {
        budget: '450000',
        campaign: {
          id: 'campaign-id',
          remoteId: 'remote-campaign-id',
          name: 'Test campaign',
          budget: '400',
          storeId: 'store-id',
          status: CampaignStatus.paused,
          paymentId: 'payment-id',
          paymentStatus: PaymentStatus.incomplete,
          shouldPauseFacebookCampaign: false,
        },
      },
    };
    facebookMock.updateCampaignBudget.mockResolvedValueOnce({ success: true });

    // when
    await adjustCampaignBudget(
      event as AdjustCampaignBudgetEvent,
      context,
      callback
    );

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Missing budget and serviceFee'),
      }),
      expect.anything()
    );
  });

  it('should throw an error, if campaign update failed', async () => {
    // given
    const event = {
      arguments: {
        budget: '450000',
        serviceFee: '4500',
        campaign: {
          id: 'campaign-id',
          remoteId: 'remote-campaign-id',
          name: 'Test campaign',
          budget: '400',
          storeId: 'store-id',
          status: CampaignStatus.paused,
          paymentId: 'payment-id',
          paymentStatus: PaymentStatus.incomplete,
          shouldPauseFacebookCampaign: false,
        },
      },
    };
    facebookMock.updateCampaignBudget.mockRejectedValueOnce(new Error('D`oh'));

    // when
    await adjustCampaignBudget(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('D`oh'),
      }),
      expect.anything()
    );
  });
});
