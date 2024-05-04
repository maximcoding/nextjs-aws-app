import { CampaignStatus, PaymentStatus } from '@utils/prisma';
import { Context } from 'aws-lambda';
import { ZodError } from 'zod';

const facebookMock = {
  createCampaign: jest.fn(),
};

jest.mock('@utils/facebook-client', () => ({
  __esModule: true,
  default: () => facebookMock,
  CampaignStatus: {
    PAUSED: 'paused',
  },
}));

import { CreateCampaignEvent, handler as createCampaign } from './';

describe('facebook createAudience', () => {
  const callback = jest.fn();

  const context = {} as Context;

  beforeEach(() => jest.resetAllMocks());

  it('should return remote campaign id', async () => {
    // given
    const event = {
      arguments: {
        campaign: {
          id: 'campaign-id',
          remoteId: null,
          name: 'Test campaign',
          budget: '400',
          storeId: 'store-id',
          audiences: [],
          status: CampaignStatus.paused,
          paymentId: 'payment-id',
          paymentStatus: PaymentStatus.incomplete,
          shouldPauseFacebookCampaign: false,
        },
        budget: '74900',
        serviceFee: '4900',
      },
    };
    facebookMock.createCampaign.mockResolvedValueOnce({
      data: {
        id: 'new-campaign-id',
      },
    });

    // when
    const result = await createCampaign(event, context, callback);

    // then
    expect(result).toEqual('new-campaign-id');
  });

  it('should calculate and pass campaign budget to facebook client', async () => {
    // given
    const event = {
      arguments: {
        campaign: {
          id: 'campaign-id',
          remoteId: null,
          name: 'Test campaign',
          budget: '400',
          storeId: 'store-id',
          audiences: [],
          status: CampaignStatus.paused,
          paymentId: 'payment-id',
          paymentStatus: PaymentStatus.incomplete,
          shouldPauseFacebookCampaign: false,
        },
        budget: '74900',
        serviceFee: '4900',
      },
    };
    facebookMock.createCampaign.mockResolvedValueOnce({
      data: {
        id: 'new-campaign-id',
      },
    });

    // when
    await createCampaign(event, context, callback);

    // then
    expect(facebookMock.createCampaign).toHaveBeenCalledWith({
      name: 'Test campaign',
      dailyBudget: 1166,
      status: CampaignStatus.paused,
    });
  });

  it('should throw validation error, if campaign payload is missing', async () => {
    // given
    const event = { arguments: {} } as CreateCampaignEvent;
    facebookMock.createCampaign.mockResolvedValueOnce({
      data: {
        id: 'new-campaign-id',
      },
    });

    // when
    await createCampaign(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.any(ZodError),
      expect.anything()
    );
  });

  it('should throw error, if facebook call fails', async () => {
    // given
    const event = {
      arguments: {
        campaign: {
          id: 'campaign-id',
          remoteId: null,
          name: 'Test campaign',
          budget: '400',
          storeId: 'store-id',
          audiences: [],
          status: CampaignStatus.paused,
          paymentId: 'payment-id',
          paymentStatus: PaymentStatus.incomplete,
          shouldPauseFacebookCampaign: false,
        },
        budget: '74900',
        serviceFee: '4900',
      },
    };
    facebookMock.createCampaign.mockRejectedValue(Error('D`oh!'));

    // when
    await createCampaign(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('D`oh!'),
      }),
      expect.anything()
    );
  });
});
