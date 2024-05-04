import { AudienceFilterType, PrismaClient } from '@utils/prisma';
import { Context } from 'aws-lambda';
import { handler as getSharedAudience } from '.';

describe('updateSharedAudiences()', () => {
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
    const audience = await prisma.sharedAudience.create({
      data: {
        name: 'audienceName',
        filterType: AudienceFilterType.state,
        filterValue: 'fl',
      },
    });

    const event = {
      arguments: {
        payload: {
          audienceUpdatedAt: new Date('2022-12-17').toISOString(),
        },
        sharedAudiences: [audience],
      },
    };

    // when
    await getSharedAudience(event, context, callback, prisma);

    // then
    const updatedAudience = await prisma.sharedAudience.findFirst({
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
    const audienceFl = await prisma.sharedAudience.create({
      data: {
        name: 'audienceName',
        filterType: AudienceFilterType.state,
        filterValue: 'fl',
      },
    });

    const audienceFr = await prisma.sharedAudience.create({
      data: {
        name: 'audienceName',
        filterType: AudienceFilterType.country,
        filterValue: 'fr',
        audienceUpdatedAt: new Date('2021-12-17'),
      },
    });

    const audienceOh = await prisma.sharedAudience.create({
      data: {
        name: 'audienceName',
        filterType: AudienceFilterType.state,
        filterValue: 'oh',
        audienceUpdatedAt: new Date('2021-12-18'),
      },
    });

    const audiences = [audienceFl, audienceFr, audienceOh];

    const event = {
      arguments: {
        payload: {
          audienceUpdatedAt: new Date('2022-12-17').toISOString(),
        },
        sharedAudiences: [audienceFl, audienceFr, audienceOh],
      },
    };

    // when
    await getSharedAudience(event, context, callback, prisma);

    // then
    const updatedAudiences = await prisma.sharedAudience.findMany({
      where: {
        id: {
          in: audiences.map(({ id }) => id),
        },
      },
    });
    expect(updatedAudiences).toEqual([
      expect.objectContaining({
        id: audienceFl.id,
        audienceUpdatedAt: new Date('2022-12-17'),
      }),
      expect.objectContaining({
        id: audienceFr.id,
        audienceUpdatedAt: new Date('2022-12-17'),
      }),
      expect.objectContaining({
        id: audienceOh.id,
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
        sharedAudiences: [],
      },
    };

    const spy = jest.spyOn(prisma.sharedAudience, 'updateMany');

    // when
    await getSharedAudience(event, context, callback, prisma);

    // then
    expect(spy).not.toHaveBeenCalled();
  });

  it('should not run update, if no payload was provided', async () => {
    // given
    const audienceOh = await prisma.sharedAudience.create({
      data: {
        name: 'audienceName',
        filterType: AudienceFilterType.state,
        filterValue: 'oh',
        audienceUpdatedAt: new Date('2021-12-18'),
      },
    });

    const event = {
      arguments: {
        payload: {},
        sharedAudiences: [audienceOh],
      },
    };

    const spy = jest.spyOn(prisma.sharedAudience, 'updateMany');

    // when
    await getSharedAudience(event, context, callback, prisma);

    // then
    expect(spy).not.toHaveBeenCalled();
  });
});
