import { Context } from 'aws-lambda';
import {
  CampaignStatus,
  PaymentStatus,
  PrismaClient,
  getClient,
} from '@utils/prisma';

import { GetCampaignByEvent, handler as getCampaignBy } from '.';
import { ZodError } from 'zod';

let prisma: PrismaClient;

describe('getCampaignBy', () => {
  const callback = jest.fn().mockImplementation(console.log);

  const context = {} as Context;

  beforeAll(async () => {
    prisma = await getClient();
  });

  afterEach(() => jest.resetAllMocks());

  afterAll(() => prisma.$disconnect());

  const createCampaign = async () => {
    return prisma.campaign.create({
      data: {
        paymentId: `payment-id-${Math.random()}`,
        name: 'test-campaign',
        remoteId: `remote-id-${Math.random()}`,
        budget: 'over 9000',
        status: CampaignStatus.active,
        paymentStatus: PaymentStatus.incomplete,
        store: {
          create: {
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
        },
      },
    });
  };

  afterEach(() => {
    callback.mockReset();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should return campaign with given payment id', async () => {
    // given
    const campaign = await createCampaign();
    const event = {
      getCampaign: {
        Payload: {
          paymentId: campaign.paymentId,
        },
      },
    };

    // when
    const result = await getCampaignBy(event, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.objectContaining({
        id: campaign.id,
      })
    );
  });

  it('should return campaign with given remote id', async () => {
    // given
    const campaign = await createCampaign();
    const event = {
      getCampaign: {
        Payload: {
          remoteId: campaign.remoteId,
        },
      },
    };

    // when
    const result = await getCampaignBy(event, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.objectContaining({
        id: campaign.id,
      })
    );
  });

  it('should return campaign with given id', async () => {
    // given
    const campaign = await createCampaign();
    const event = {
      getCampaign: {
        Payload: {
          id: campaign.id,
        },
      },
    };

    // when
    const result = await getCampaignBy(event, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.objectContaining({
        id: campaign.id,
      })
    );
  });

  it('should throw validation error, if paramters where empty', async () => {
    // given
    const event = {
      getCampaign: {
        Payload: {},
      },
    };

    // when
    await getCampaignBy(event, context, callback, prisma);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Missing where parameter'),
      }),
      expect.anything()
    );
  });

  it('should throw error, if getCampaign parameters is missing', async () => {
    // given
    const event = {} as GetCampaignByEvent;

    // when
    await getCampaignBy(event, context, callback, prisma);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.any(ZodError),
      expect.anything()
    );
  });

  it('should throw error, if campaign was not found', async () => {
    // given
    const event = {
      getCampaign: {
        Payload: {
          paymentId: `no-such-id-${Math.random()}`,
        },
      },
    };

    // when
    await getCampaignBy(event, context, callback, prisma);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining(
          'Campaign not found for given parameters'
        ),
      }),
      expect.anything()
    );
  });
});
