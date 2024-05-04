import { Context } from 'aws-lambda';
import ObjectID from 'bson-objectid';
import {
  AdSetType,
  AudienceFilterType,
  CampaignStatus,
  clearAll,
  getClient,
  PaymentStatus,
  PrismaClient,
} from '@utils/prisma';
import { handler as saveAdSets, SaveAdSetsEvent } from '.';

describe('saveAdSets', () => {
  let prisma: PrismaClient;

  const context = {} as Context;

  const callback = jest.fn();

  beforeAll(async () => {
    prisma = await getClient();
    await clearAll(prisma);
  });

  afterEach(() => jest.resetAllMocks());

  afterAll(() => prisma.$disconnect());

  it('should return created ad sets', async () => {
    // given
    const campaign = await prisma.campaign.create({
      data: {
        name: 'test campaign',
        budget: '20000',
        status: CampaignStatus.active,
        paymentStatus: PaymentStatus.done,
        storeId: new ObjectID().toHexString(),
      },
    });

    const event = {
      arguments: {
        adSets: [
          {
            remoteId: 'remoteId-1',
            content: [],
            storeAudiences: [],
            sharedAudiences: [],
            adSetType: AdSetType.new,
          },
          {
            remoteId: 'remoteId-2',
            content: [],
            storeAudiences: [],
            sharedAudiences: [],
            adSetType: AdSetType.returning,
          },
        ],
        campaignId: campaign.id,
      },
    };

    // when
    const result = await saveAdSets(event, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.arrayContaining([
        {
          id: expect.any(String),
          remoteId: 'remoteId-1',
          content: [],
          storeAudiences: [],
          sharedAudiences: [],
          adSetType: AdSetType.new,
        },
        {
          id: expect.any(String),
          remoteId: 'remoteId-2',
          content: [],
          storeAudiences: [],
          sharedAudiences: [],
          adSetType: AdSetType.returning,
        },
      ])
    );
  });

  it('should include content and audiences in created ad sets', async () => {
    // given
    const campaign = await prisma.campaign.create({
      data: {
        name: 'test campaign',
        budget: '20000',
        status: CampaignStatus.active,
        paymentStatus: PaymentStatus.done,
        storeId: new ObjectID().toHexString(),
      },
    });

    const sharedAudience = await prisma.sharedAudience.create({
      data: {
        name: 'Test shared audience',
        filterType: AudienceFilterType.country,
        filterValue: 'Laponia',
        integrations: [],
      },
    });

    const storeAudience = await prisma.storeAudience.create({
      data: {
        name: 'Test store audience',
        storeId: new ObjectID().toHexString(),
        integrations: [],
      },
    });

    const contentId = new ObjectID().toHexString();

    const event = {
      arguments: {
        adSets: [
          {
            remoteId: 'remoteId-1',
            content: [
              {
                contentId,
                remoteId: 'remote-id',
              },
            ],
            storeAudiences: [],
            sharedAudiences: [sharedAudience.id],
            adSetType: AdSetType.new,
          },
          {
            remoteId: 'remoteId-2',
            content: [],
            storeAudiences: [storeAudience.id],
            sharedAudiences: [],
            adSetType: AdSetType.returning,
          },
        ],
        campaignId: campaign.id,
      },
    };

    // when
    const result = await saveAdSets(event, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.arrayContaining([
        {
          id: expect.any(String),
          remoteId: 'remoteId-1',
          content: [
            expect.objectContaining({
              contentId,
            }),
          ],
          storeAudiences: [],
          sharedAudiences: [
            expect.objectContaining({
              id: sharedAudience.id,
            }),
          ],
          adSetType: AdSetType.new,
        },
        {
          id: expect.any(String),
          remoteId: 'remoteId-2',
          content: [],
          storeAudiences: [
            expect.objectContaining({
              id: storeAudience.id,
            }),
          ],
          sharedAudiences: [],
          adSetType: AdSetType.returning,
        },
      ])
    );
  });

  it('should return empty array, if no adsets where provided', async () => {
    // given
    const event = {
      arguments: {
        adSets: [],
        campaignId: new ObjectID().toHexString(),
      },
    };

    // when
    const result = await saveAdSets(event, context, callback, prisma);

    // then
    expect(result).toEqual([]);
  });

  it('should throw an error, when adsets are missing in the payload', async () => {
    // given
    const event = {
      arguments: {
        campaignId: new ObjectID().toHexString(),
      },
    };

    // when
    await saveAdSets(event as SaveAdSetsEvent, context, callback, prisma);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('No ad sets found'),
      }),
      expect.anything()
    );
  });

  it('should throw an error, when campaign id is missing in the payload', async () => {
    // when
    await saveAdSets(
      {
        arguments: { adSets: [], campaignId: null as unknown },
      } as SaveAdSetsEvent,
      context,
      callback,
      prisma
    );

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Campaign id not found'),
      }),
      expect.anything()
    );
  });
});
