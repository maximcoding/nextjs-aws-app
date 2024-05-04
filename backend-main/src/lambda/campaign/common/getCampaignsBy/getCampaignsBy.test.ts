import { Context } from 'aws-lambda';
import ObjectID from 'bson-objectid';
import {
  CampaignStatus,
  PaymentStatus,
  PrismaClient,
  clearAll,
  getClient,
} from '@utils/prisma';

import { GetCampaignsByEvent, handler as getCampaignsBy } from '.';

let prisma: PrismaClient;

describe('getCampaignsBy', () => {
  const callback = jest.fn().mockImplementation(console.log);

  const context = {} as Context;

  beforeAll(async () => {
    prisma = await getClient();
  });

  afterEach(() => jest.resetAllMocks());

  const createCampaigns = async () => {
    const group = await prisma.group.create({
      data: {
        owner: {
          create: {
            email: `test-email-${Math.random()}`,
            cognitoId: `irrelevant-id-${Math.random()}`,
          },
        },
      },
    });

    const store = await prisma.store.create({
      data: {
        currency: 'USD',
        groupId: group.id,
      },
    });

    const secondStore = await prisma.store.create({
      data: {
        currency: 'USD',
        groupId: group.id,
      },
    });

    const campaign1 = await prisma.campaign.create({
      data: {
        paymentId: `payment-id-${Math.random()}`,
        name: 'test-campaign',
        remoteId: `remote-id-${Math.random()}`,
        budget: 'over 9000',
        status: CampaignStatus.active,
        paymentStatus: PaymentStatus.incomplete,
        storeId: store.id,
      },
    });

    const campaign2 = await prisma.campaign.create({
      data: {
        paymentId: `payment-id-${Math.random()}`,
        name: 'test-campaign',
        remoteId: `remote-id-${Math.random()}`,
        budget: 'over 9000',
        status: CampaignStatus.active,
        paymentStatus: PaymentStatus.incomplete,
        storeId: secondStore.id,
      },
    });

    return {
      group,
      store,
      secondStore,
      campaigns: [campaign1, campaign2],
    };
  };

  afterEach(() => {
    callback.mockReset();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should return campaigns for given group', async () => {
    // given
    const { group, campaigns } = await createCampaigns();
    const event = {
      arguments: {
        groupId: group.id,
      },
    };

    // when
    const result = await getCampaignsBy(event, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: campaigns[0].id,
        }),
        expect.objectContaining({
          id: campaigns[1].id,
        }),
      ])
    );
  });

  it('should return campaigns for given store', async () => {
    // given
    const { store, campaigns } = await createCampaigns();
    const event = {
      arguments: {
        storeId: store.id,
      },
    };

    // when
    const result = await getCampaignsBy(event, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: campaigns[0].id,
        }),
      ])
    );
  });

  it('should return campaigns for given status', async () => {
    // given
    await clearAll(prisma);

    const group = await prisma.group.create({
      data: {
        owner: {
          create: {
            email: `test-email-${Math.random()}`,
            cognitoId: `irrelevant-id-${Math.random()}`,
          },
        },
      },
    });

    const store = await prisma.store.create({
      data: {
        currency: 'USD',
        groupId: group.id,
      },
    });

    const campaign1 = await prisma.campaign.create({
      data: {
        paymentId: `payment-id-${Math.random()}`,
        name: 'test-campaign',
        remoteId: `remote-id-${Math.random()}`,
        budget: 'over 9000',
        status: CampaignStatus.active,
        paymentStatus: PaymentStatus.incomplete,
        storeId: store.id,
      },
    });

    const campaign2 = await prisma.campaign.create({
      data: {
        paymentId: `payment-id-${Math.random()}`,
        name: 'test-campaign',
        remoteId: `remote-id-${Math.random()}`,
        budget: 'over 9000',
        status: CampaignStatus.active,
        paymentStatus: PaymentStatus.incomplete,
        storeId: store.id,
      },
    });

    const campaign3 = await prisma.campaign.create({
      data: {
        paymentId: `payment-id-${Math.random()}`,
        name: 'test-campaign',
        remoteId: `remote-id-${Math.random()}`,
        budget: 'over 9000',
        status: CampaignStatus.paused,
        paymentStatus: PaymentStatus.incomplete,
        storeId: store.id,
      },
    });

    const event = {
      arguments: {
        status: CampaignStatus.active,
      },
    };

    // when
    const result = await getCampaignsBy(event, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: campaign1.id,
        }),
        expect.objectContaining({
          id: campaign2.id,
        }),
      ])
    );

    expect(result).toEqual(
      expect.not.arrayContaining([
        expect.objectContaining({
          id: campaign3.id,
        }),
      ])
    );
  });

  it('should combine group id and campaigns status', async () => {
    // given
    await clearAll(prisma);
    const group = await prisma.group.create({
      data: {
        owner: {
          create: {
            email: `test-email-${Math.random()}`,
            cognitoId: `irrelevant-id-${Math.random()}`,
          },
        },
      },
    });

    const store = await prisma.store.create({
      data: {
        currency: 'USD',
        groupId: group.id,
      },
    });

    const campaign1 = await prisma.campaign.create({
      data: {
        paymentId: `payment-id-${Math.random()}`,
        name: 'test-campaign',
        remoteId: `remote-id-${Math.random()}`,
        budget: 'over 9000',
        status: CampaignStatus.active,
        paymentStatus: PaymentStatus.incomplete,
        storeId: store.id,
      },
    });

    const campaign2 = await prisma.campaign.create({
      data: {
        paymentId: `payment-id-${Math.random()}`,
        name: 'test-campaign',
        remoteId: `remote-id-${Math.random()}`,
        budget: 'over 9000',
        status: CampaignStatus.active,
        paymentStatus: PaymentStatus.incomplete,
        storeId: new ObjectID().toHexString(),
      },
    });

    const campaign3 = await prisma.campaign.create({
      data: {
        paymentId: `payment-id-${Math.random()}`,
        name: 'test-campaign',
        remoteId: `remote-id-${Math.random()}`,
        budget: 'over 9000',
        status: CampaignStatus.paused,
        paymentStatus: PaymentStatus.incomplete,
        storeId: store.id,
      },
    });

    const event = {
      arguments: {
        status: CampaignStatus.active,
        groupId: store.groupId,
      },
    };

    // when
    const result = await getCampaignsBy(event, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: campaign1.id,
        }),
      ])
    );

    expect(result).toEqual(
      expect.not.arrayContaining([
        expect.objectContaining({
          id: campaign2.id,
        }),
        expect.objectContaining({
          id: campaign3.id,
        }),
      ])
    );
  });

  it('should return empty list if no parameters were provided', async () => {
    // given
    const event = {
      arguments: {},
    } as GetCampaignsByEvent;

    // when
    const result = await getCampaignsBy(event, context, callback, prisma);

    // then
    expect(result).toEqual([]);
  });
});
