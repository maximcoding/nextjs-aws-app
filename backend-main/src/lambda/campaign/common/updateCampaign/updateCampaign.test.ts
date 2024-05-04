import { Context } from 'aws-lambda';
import {
  CampaignStatus,
  PaymentStatus,
  PrismaClient,
  getClient,
} from '@utils/prisma';

import { UpdateCampaignEvent, handler as updateCampaign } from '.';
import ObjectID from 'bson-objectid';
import { ZodError } from 'zod';
import { Campaign } from '../../validators';

let prisma: PrismaClient;

describe('updateCampaign', () => {
  const callback = jest.fn();

  const context = {} as Context;

  beforeAll(async () => {
    prisma = await getClient();
  });

  afterEach(() => {
    callback.mockReset();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  const createCampaign = async () => {
    return prisma.campaign.create({
      data: {
        paymentStatus: PaymentStatus.incomplete,
        name: 'test-campaign',
        budget: 'over 9001',
        status: CampaignStatus.processing,
        store: {
          create: {
            currency: 'USD',
            group: {
              create: {
                deleted: false,
                ownerId: new ObjectID().toHexString(),
              },
            },
          },
        },
      },
      include: {
        adSets: true,
      },
    });
  };

  it('should return updated campaign', async () => {
    // given
    const campaign = await createCampaign();
    const remoteId = `new-remote-id-${Math.random()}`;
    const event = {
      arguments: {
        id: campaign.id,
        remoteId: remoteId,
      },
    };

    // when
    const result = await updateCampaign(event, context, callback, prisma);

    // then
    expect(Campaign.safeParse(result).success).toBe(true);
    expect(result).toEqual(
      expect.objectContaining({
        id: campaign.id,
        remoteId: remoteId,
      })
    );
  });

  it('should update campaign', async () => {
    // given
    const campaign = await createCampaign();
    const event = {
      arguments: {
        id: campaign.id,
        paymentStatus: PaymentStatus.done,
        status: CampaignStatus.active,
      },
    };

    // when
    await updateCampaign(event, context, callback, prisma);

    // then
    const updatedCampaign = await prisma.campaign.findUnique({
      where: {
        id: campaign.id,
      },
    });

    expect(updatedCampaign).toEqual(
      expect.objectContaining({
        id: campaign.id,
        paymentStatus: PaymentStatus.done,
        status: CampaignStatus.active,
      })
    );
  });

  it('should throw validation error, if update campaign is missing id', async () => {
    // given
    const event = {
      arguments: {
        paymentStatus: PaymentStatus.done,
        status: CampaignStatus.active,
      },
    } as UpdateCampaignEvent;

    // when
    await updateCampaign(event, context, callback, prisma);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.any(ZodError),
      expect.anything()
    );
  });

  it('should throw validatiom error, if update campaign has unexpected fields', async () => {
    // given
    const event = {
      arguments: {
        id: 'whatever-id',
        audience: {
          name: 'I am not supposed to be here...',
        },
      },
    } as UpdateCampaignEvent;

    // when
    await updateCampaign(event, context, callback, prisma);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.any(ZodError),
      expect.anything()
    );
  });
});
