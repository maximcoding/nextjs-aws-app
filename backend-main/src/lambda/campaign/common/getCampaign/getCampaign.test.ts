import { Context } from 'aws-lambda';
import {
  CampaignStatus,
  PaymentStatus,
  PrismaClient,
  getClient,
} from '@utils/prisma';
import ObjectID from 'bson-objectid';

import { GetCampaignEvent, handler as getCampaign } from '.';

let prisma: PrismaClient;

describe('getCampaign', () => {
  const callback = jest.fn();

  const context = {} as Context;

  beforeAll(async () => {
    prisma = await getClient();
  });

  afterEach(() => callback.mockReset());

  afterAll(async () => {
    await prisma.$disconnect();
  });

  const createCampaign = () => {
    return prisma.campaign.create({
      data: {
        name: 'test-campaign',
        budget: 'over 9001',
        status: CampaignStatus.active,
        storeId: ObjectID().toHexString(),
        paymentStatus: PaymentStatus.incomplete,
      },
      include: {
        adSets: {
          include: {
            content: true,
          },
        },
      },
    });
  };

  it('should return found campaign', async () => {
    // given
    const campaign = await createCampaign();
    const event = {
      arguments: {
        campaignId: campaign.id,
      },
    };

    // when
    const result = await getCampaign(event, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.objectContaining({
        id: campaign.id,
      })
    );
  });

  it('should throw validation error, if campaign was not found', async () => {
    // given
    const event = {
      arguments: {
        campaignId: ObjectID().toHexString(),
      },
    };

    // when
    await getCampaign(event, context, callback, prisma);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('not found'),
      }),
      expect.anything()
    );
  });

  it('should throw error, if campaignId input is missing', async () => {
    // given
    const event = {} as GetCampaignEvent;

    // when
    await getCampaign(event, context, callback, prisma);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Missing campaign id!'),
      }),
      expect.anything()
    );
  });
});
