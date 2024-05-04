import { Context } from 'aws-lambda';
import ObjectID from 'bson-objectid';
import { clearAll, getClient, PrismaClient } from '@utils/prisma';
import { handler as updateAds } from '.';

describe('updateAds', () => {
  let prisma: PrismaClient;

  const context = {} as Context;

  const callback = jest.fn();

  beforeAll(async () => {
    prisma = await getClient();
    await clearAll(prisma);
  });

  afterEach(() => jest.resetAllMocks());

  afterAll(() => prisma.$disconnect());

  it('should add new ads', async () => {
    // given
    const adRemoteId1 = `remote-id-${Math.random()}`;
    const adRemoteId2 = `remote-id-${Math.random()}`;

    const event = {
      arguments: {
        toRemove: [],
        toAdd: [
          {
            adSetId: new ObjectID().toHexString(),
            contentId: new ObjectID().toHexString(),
            remoteId: adRemoteId1,
          },
          {
            adSetId: new ObjectID().toHexString(),
            contentId: new ObjectID().toHexString(),
            remoteId: adRemoteId2,
          },
        ],
      },
    };

    // when
    const result = await updateAds(event, context, callback, prisma);

    // then
    const createdAds = await prisma.ad.findMany({
      where: {
        remoteId: {
          in: [adRemoteId1, adRemoteId2],
        },
      },
    });
    expect(createdAds.length).toEqual(2);
    expect(result).toEqual(true);
  });

  it('should remove ads', async () => {
    // given
    const adToRemove = await prisma.ad.create({
      data: {
        adSetId: new ObjectID().toHexString(),
        contentId: new ObjectID().toHexString(),
        remoteId: 'remote-id',
      },
    });

    const event = {
      arguments: {
        toRemove: [adToRemove],
        toAdd: [],
      },
    };

    // when
    const result = await updateAds(event, context, callback, prisma);

    // then
    const removeAd = await prisma.ad.findFirst({
      where: {
        id: adToRemove.id,
      },
    });
    expect(removeAd).toEqual(null);
    expect(result).toEqual(true);
  });
});
