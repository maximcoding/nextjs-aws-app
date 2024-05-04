import { Context } from 'aws-lambda';
import {
  CampaignStatus,
  PaymentStatus,
  PrismaClient,
  Store,
  getClient,
} from '@utils/prisma';

import { CreateCampaignEvent, handler as createCampaign } from '.';
import { ZodError } from 'zod';
import { Campaign } from '../../validators';

let prisma: PrismaClient;

describe('createCampaign', () => {
  const callback = jest.fn();

  const context = {} as Context;

  let store: Store;

  beforeAll(async () => {
    prisma = await getClient();

    store = await prisma.store.create({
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
  });

  afterEach(() => {
    callback.mockReset();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should return saved campaign', async () => {
    // given
    const event = {
      input: {
        storeId: store.id,
        contentRemoteIds: ['content-1', 'content-2'],
        priceId: 'price-id',
        paymentMethodId: 'payment-method-id',
        campaignName: 'campaign-name',
        adViewsCommitment: '1000',
        customersCommitment: '200',
      },
      stripeSubscription: {
        Payload: {
          subscriptionId: 'subscription-id',
        },
      },
      budget: {
        Payload: {
          value: '9000',
          id: 'price-id',
          serviceFee: 'pro-bono',
        },
      },
    };

    // when
    const result = await createCampaign(event, context, callback, prisma);
    Campaign.parse(result);

    // then
    expect(result).toEqual(
      expect.objectContaining({
        storeId: store.id,
        budget: event.budget.Payload.value,
        status: CampaignStatus.processing,
        paymentStatus: PaymentStatus.incomplete,
        id: expect.anything(),
        campaignCommitment: {
          adViews: '1000',
          customers: '200',
        },
      })
    );
  });

  it('should throw validation error, if input is incorrect', async () => {
    // given
    const event = {
      input: {
        contentRemoteIds: ['content-1', 'content-2'],
        priceId: 'price-id',
        paymentMethodId: 'payment-method-id',
        campaignName: 'campaign-name',
      },
      stripeSubscription: {
        Payload: {
          subscriptionId: 'subscription-id',
        },
      },
      budget: {
        Payload: {
          value: '9000',
          id: 'price-id',
          serviceFee: 'pro-bono',
        },
      },
    } as CreateCampaignEvent;

    // when
    await createCampaign(event, context, callback, prisma);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.any(ZodError),
      expect.anything()
    );
  });

  it('should throw error, if stripe subscription is missing', async () => {
    // given
    const event = {
      input: {
        storeId: store.id,
        contentRemoteIds: ['content-1', 'content-2'],
        priceId: 'price-id',
        paymentMethodId: 'payment-method-id',
        campaignName: 'campaign-name',
      },
      budget: {
        Payload: {
          value: '9000',
          id: 'price-id',
          serviceFee: 'pro-bono',
        },
      },
    } as CreateCampaignEvent;

    // when
    await createCampaign(event, context, callback, prisma);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.any(ZodError),
      expect.anything()
    );
  });

  it('should throw validation error, if budget is missing', async () => {
    // given
    const event = {
      input: {
        storeId: store.id,
        contentRemoteIds: ['content-1', 'content-2'],
        priceId: 'price-id',
        paymentMethodId: 'payment-method-id',
        campaignName: 'campaign-name',
      },
      stripeSubscription: {
        Payload: {
          subscriptionId: 'subscription-id',
        },
      },
    } as CreateCampaignEvent;

    // when
    await createCampaign(event, context, callback, prisma);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.any(ZodError),
      expect.anything()
    );
  });
});
