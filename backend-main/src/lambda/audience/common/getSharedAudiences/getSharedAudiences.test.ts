import { AudienceFilterType, PrismaClient } from '@utils/prisma';
import { Context } from 'aws-lambda';
import ObjectID from 'bson-objectid';
import { handler as getSharedAudience } from '.';

describe('getSharedAudiences', () => {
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

  it('should return all shared audiences', async () => {
    // given
    await prisma.sharedAudience.createMany({
      data: [
        {
          name: 'audienceName',
          filterType: AudienceFilterType.state,
          filterValue: 'fl',
        },
        {
          name: 'audienceName2',
          filterType: AudienceFilterType.state,
          filterValue: 'oh',
        },
        {
          name: 'audienceName3',
          filterType: AudienceFilterType.country,
          filterValue: 'pl',
        },
        {
          name: 'audienceName4',
          filterType: AudienceFilterType.country,
          filterValue: 'fr',
        },
      ],
    });

    // when
    const result = await getSharedAudience({}, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          name: 'audienceName',
          filterType: AudienceFilterType.state,
          filterValue: 'fl',
        }),
        expect.objectContaining({
          name: 'audienceName2',
          filterType: AudienceFilterType.state,
          filterValue: 'oh',
        }),
        expect.objectContaining({
          name: 'audienceName3',
          filterType: AudienceFilterType.country,
          filterValue: 'pl',
        }),
        expect.objectContaining({
          name: 'audienceName4',
          filterType: AudienceFilterType.country,
          filterValue: 'fr',
        }),
      ])
    );
  });

  it('should return shared audiences, that were updated before given date', async () => {
    // given
    const audiences = [
      {
        id: new ObjectID().toHexString(),
        name: 'audienceName',
        filterType: AudienceFilterType.state,
        filterValue: 'fl',
        audienceUpdatedAt: new Date('2022-12-17'),
      },
      {
        id: new ObjectID().toHexString(),
        name: 'audienceName2',
        filterType: AudienceFilterType.state,
        filterValue: 'oh',
        audienceUpdatedAt: new Date('2022-12-18'),
      },
      {
        id: new ObjectID().toHexString(),
        name: 'audienceName3',
        filterType: AudienceFilterType.country,
        filterValue: 'pl',
        audienceUpdatedAt: new Date('2022-12-19'),
      },
      {
        id: new ObjectID().toHexString(),
        name: 'audienceName4',
        filterType: AudienceFilterType.country,
        filterValue: 'fr',
        audienceUpdatedAt: new Date('2022-12-20'),
      },
    ];

    await prisma.sharedAudience.createMany({
      data: audiences,
    });

    // when
    const result = await getSharedAudience(
      {
        arguments: {
          audienceUpdatedAt: new Date('2022-12-18').toISOString(),
        },
      },
      context,
      callback,
      prisma
    );

    // then
    expect(result?.length).toEqual(2);
    expect(result).toEqual([
      expect.objectContaining({
        id: audiences[0].id,
      }),
      expect.objectContaining({
        id: audiences[1].id,
      }),
    ]);
  });

  it('should return shared audiences, that had no audienceUpdateAt set', async () => {
    // given
    const audiences = [
      {
        id: new ObjectID().toHexString(),
        name: 'audienceName',
        filterType: AudienceFilterType.state,
        filterValue: 'fl',
        audienceUpdatedAt: null,
      },
      {
        id: new ObjectID().toHexString(),
        name: 'audienceName2',
        filterType: AudienceFilterType.state,
        filterValue: 'oh',
        audienceUpdatedAt: new Date('2022-12-18'),
      },
      {
        id: new ObjectID().toHexString(),
        name: 'audienceName3',
        filterType: AudienceFilterType.country,
        filterValue: 'pl',
        audienceUpdatedAt: new Date('2022-12-19'),
      },
      {
        id: new ObjectID().toHexString(),
        name: 'audienceName4',
        filterType: AudienceFilterType.country,
        filterValue: 'fr',
        audienceUpdatedAt: new Date('2022-12-20'),
      },
    ];

    await prisma.sharedAudience.createMany({
      data: audiences,
    });

    // when
    const result = await getSharedAudience(
      {
        arguments: {
          audienceUpdatedAt: new Date('2022-12-18').toISOString(),
        },
      },
      context,
      callback,
      prisma
    );

    console.log(result);

    // then
    expect(result?.length).toEqual(2);
    expect(result).toEqual([
      expect.objectContaining({
        id: audiences[0].id,
      }),
      expect.objectContaining({
        id: audiences[1].id,
      }),
    ]);
  });

  it('should return empty array, if no audience were found', async () => {
    // given
    // when
    const result = await getSharedAudience({}, context, callback, prisma);

    // then
    expect(result).toEqual([]);
  });
});
