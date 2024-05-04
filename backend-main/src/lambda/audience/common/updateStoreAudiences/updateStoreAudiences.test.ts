import { PrismaClient } from '@utils/prisma';
import { Context } from 'aws-lambda';
import ObjectID from 'bson-objectid';
import { handler as updateStoreAudiences } from '.';

describe('updateStoreAudiences()', () => {
  let prisma: PrismaClient;

  const context = {} as Context;

  const callback = jest.fn();

  beforeAll(async () => {
    prisma = new PrismaClient({
      log: ['warn', 'error'],
    });

    await prisma.$transaction([prisma.sharedAudience.deleteMany()]);
  });

  afterEach(async () => {
    jest.resetAllMocks();
    await prisma.$transaction([prisma.sharedAudience.deleteMany()]);
  });

  afterAll(() => prisma.$disconnect());

  it('should update the date on given audience', async () => {
    // given
    const audience = await prisma.storeAudience.create({
      data: {
        name: 'audienceName',
        storeId: new ObjectID().toHexString(),
      },
    });

    const event = {
      arguments: {
        payload: {
          audienceUpdatedAt: new Date('2022-12-17').toISOString(),
        },
        storeAudiences: [audience],
      },
    };

    // when
    await updateStoreAudiences(event, context, callback, prisma);

    // then
    const updatedAudience = await prisma.storeAudience.findFirst({
      where: {
        id: audience.id,
      },
    });
    expect(updatedAudience).toEqual(
      expect.objectContaining({
        audienceUpdatedAt: new Date('2022-12-17'),
      })
    );
  });

  it('should update multiple audiences', async () => {
    // given
    const audience1 = await prisma.storeAudience.create({
      data: {
        name: 'audienceName1',
        storeId: new ObjectID().toHexString(),
      },
    });

    const audience2 = await prisma.storeAudience.create({
      data: {
        name: 'audienceName2',
        storeId: new ObjectID().toHexString(),
        audienceUpdatedAt: new Date('2021-12-17'),
      },
    });

    const audience3 = await prisma.storeAudience.create({
      data: {
        name: 'audienceName3',
        storeId: new ObjectID().toHexString(),
        audienceUpdatedAt: new Date('2021-12-18'),
      },
    });

    const audiences = [audience1, audience2, audience3];

    const event = {
      arguments: {
        payload: {
          audienceUpdatedAt: new Date('2022-12-17').toISOString(),
        },
        storeAudiences: audiences,
      },
    };

    // when
    await updateStoreAudiences(event, context, callback, prisma);

    // then
    const updatedAudiences = await prisma.storeAudience.findMany({
      where: {
        id: {
          in: audiences.map(({ id }) => id),
        },
      },
    });
    expect(updatedAudiences).toEqual([
      expect.objectContaining({
        id: audience1.id,
        audienceUpdatedAt: new Date('2022-12-17'),
      }),
      expect.objectContaining({
        id: audience2.id,
        audienceUpdatedAt: new Date('2022-12-17'),
      }),
      expect.objectContaining({
        id: audience3.id,
        audienceUpdatedAt: new Date('2022-12-17'),
      }),
    ]);
  });

  it('should not run update, if no audiences where provided', async () => {
    // given
    const event = {
      arguments: {
        payload: {
          audienceUpdatedAt: new Date('2022-12-17').toISOString(),
        },
        storeAudiences: [],
      },
    };

    const spy = jest.spyOn(prisma.sharedAudience, 'updateMany');

    // when
    await updateStoreAudiences(event, context, callback, prisma);

    // then
    expect(spy).not.toHaveBeenCalled();
  });

  it('should not run update, if no payload was provided', async () => {
    // given
    const audience = await prisma.storeAudience.create({
      data: {
        name: 'audienceName',
        storeId: new ObjectID().toHexString(),
        audienceUpdatedAt: new Date('2021-12-18'),
      },
    });

    const event = {
      arguments: {
        payload: {},
        storeAudiences: [audience],
      },
    };

    const spy = jest.spyOn(prisma.sharedAudience, 'updateMany');

    // when
    await updateStoreAudiences(event, context, callback, prisma);

    // then
    expect(spy).not.toHaveBeenCalled();
  });
});
