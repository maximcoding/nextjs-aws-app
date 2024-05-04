import { PrismaClient } from '@utils/prisma';
import { Context } from 'aws-lambda';
import ObjectID from 'bson-objectid';
import { handler as getStoreAudiences } from '.';

describe('getStoreAudiences', () => {
  let prisma: PrismaClient;

  const context = {} as Context;

  const callback = jest.fn();

  beforeAll(async () => {
    prisma = new PrismaClient({
      log: ['warn', 'error'],
    });

    await prisma.$transaction([prisma.storeAudience.deleteMany()]);
  });

  afterEach(async () => {
    jest.resetAllMocks();
    await prisma.$transaction([prisma.storeAudience.deleteMany()]);
  });

  afterAll(() => prisma.$disconnect());

  it('should return all store audiences', async () => {
    // given
    await prisma.storeAudience.createMany({
      data: [
        {
          name: 'audienceName',
          storeId: new ObjectID().toHexString(),
        },
        {
          name: 'audienceName2',
          storeId: new ObjectID().toHexString(),
        },
        {
          name: 'audienceName3',
          storeId: new ObjectID().toHexString(),
        },
        {
          name: 'audienceName4',
          storeId: new ObjectID().toHexString(),
        },
      ],
    });

    // when
    const result = await getStoreAudiences(
      { arguments: {} },
      context,
      callback,
      prisma
    );

    // then
    expect(result?.elements).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          name: 'audienceName',
        }),
        expect.objectContaining({
          name: 'audienceName2',
        }),
        expect.objectContaining({
          name: 'audienceName3',
        }),
        expect.objectContaining({
          name: 'audienceName4',
        }),
      ])
    );
  });

  it('should paginate the result', async () => {
    // given
    const audiences = [
      {
        id: new ObjectID().toHexString(),
        name: 'audienceName',
        storeId: new ObjectID().toHexString(),
      },
      {
        id: new ObjectID().toHexString(),
        name: 'audienceName2',
        storeId: new ObjectID().toHexString(),
      },
      {
        id: new ObjectID().toHexString(),
        name: 'audienceName3',
        storeId: new ObjectID().toHexString(),
      },
      {
        id: new ObjectID().toHexString(),
        name: 'audienceName4',
        storeId: new ObjectID().toHexString(),
      },
    ];

    await prisma.storeAudience.createMany({
      data: audiences,
    });

    // when
    const result = await getStoreAudiences(
      {
        arguments: {
          paginate: true,
          limit: '2',
        },
      },
      context,
      callback,
      prisma
    );

    // then
    expect(result?.elements.length).toEqual(2);
    expect(result?.elements).toEqual([
      expect.objectContaining({
        id: audiences[0].id,
      }),
      expect.objectContaining({
        id: audiences[1].id,
      }),
    ]);
    expect(result?.cursor).toEqual(audiences[1].id);
  });

  it('should return next set of audiences', async () => {
    // given
    const audiences = [
      {
        id: new ObjectID().toHexString(),
        name: 'audienceName',
        storeId: new ObjectID().toHexString(),
      },
      {
        id: new ObjectID().toHexString(),
        name: 'audienceName2',
        storeId: new ObjectID().toHexString(),
      },
      {
        id: new ObjectID().toHexString(),
        name: 'audienceName3',
        storeId: new ObjectID().toHexString(),
      },
      {
        id: new ObjectID().toHexString(),
        name: 'audienceName4',
        storeId: new ObjectID().toHexString(),
      },
    ];

    await prisma.storeAudience.createMany({
      data: audiences,
    });

    // when
    const result1 = await getStoreAudiences(
      {
        arguments: {
          paginate: true,
          limit: '2',
        },
      },
      context,
      callback,
      prisma
    );

    const result2 = await getStoreAudiences(
      {
        arguments: {
          paginate: true,
          limit: `${result1?.limit}` || undefined,
          cursor: result1?.cursor || undefined,
        },
      },
      context,
      callback,
      prisma
    );

    // then
    expect(result2?.elements.length).toEqual(2);
    expect(result2?.elements).toEqual([
      expect.objectContaining({
        id: audiences[2].id,
      }),
      expect.objectContaining({
        id: audiences[3].id,
      }),
    ]);
    expect(result2?.cursor).toEqual(audiences[3].id);
  });

  it('should return empty array, if no audience were found', async () => {
    // given
    // when
    const result = await getStoreAudiences(
      { arguments: {} },
      context,
      callback,
      prisma
    );

    // then
    expect(result).toEqual({
      elements: [],
      cursor: false,
      limit: 50,
    });
  });

  describe('audienceUpdatedAt', () => {
    it('should return only audiences with proper audienceUpdatedAt', async () => {
      // given
      const audiences = [
        {
          id: new ObjectID().toHexString(),
          name: 'audienceName',
          storeId: new ObjectID().toHexString(),
          audienceUpdatedAt: new Date('2022-12-17'),
        },
        {
          id: new ObjectID().toHexString(),
          name: 'audienceName2',
          storeId: new ObjectID().toHexString(),
          audienceUpdatedAt: new Date('2022-12-16'),
        },
        {
          id: new ObjectID().toHexString(),
          name: 'audienceName3',
          storeId: new ObjectID().toHexString(),
          audienceUpdatedAt: new Date('2022-12-18'),
        },
        {
          id: new ObjectID().toHexString(),
          name: 'audienceName4',
          storeId: new ObjectID().toHexString(),
          audienceUpdatedAt: new Date('2022-12-19'),
        },
      ];

      await prisma.storeAudience.createMany({
        data: audiences,
      });

      // when
      const result = await getStoreAudiences(
        {
          arguments: {
            audienceUpdatedAt: new Date('2022-12-18').toISOString(),
          },
        },
        context,
        callback,
        prisma
      );

      console.log(result?.elements);

      // then
      expect(result?.elements.length).toEqual(3);
      expect(result?.elements).toEqual([
        expect.objectContaining({
          id: audiences[0].id,
        }),
        expect.objectContaining({
          id: audiences[1].id,
        }),
        expect.objectContaining({
          id: audiences[2].id,
        }),
      ]);
    });

    it('should combine storeId and audienceUpdatedAt search', async () => {
      // given
      const storeId = new ObjectID().toHexString();
      const audiences = [
        {
          id: new ObjectID().toHexString(),
          name: 'audienceName',
          storeId: storeId,
          audienceUpdatedAt: new Date('2022-12-17'),
        },
        {
          id: new ObjectID().toHexString(),
          name: 'audienceName2',
          storeId: new ObjectID().toHexString(),
          audienceUpdatedAt: new Date('2022-12-16'),
        },
        {
          id: new ObjectID().toHexString(),
          name: 'audienceName3',
          storeId: storeId,
          audienceUpdatedAt: new Date('2022-12-18'),
        },
        {
          id: new ObjectID().toHexString(),
          name: 'audienceName4',
          storeId: new ObjectID().toHexString(),
          audienceUpdatedAt: new Date('2022-12-19'),
        },
      ];

      await prisma.storeAudience.createMany({
        data: audiences,
      });

      // when
      const result = await getStoreAudiences(
        {
          arguments: {
            audienceUpdatedAt: new Date('2022-12-18').toISOString(),
            storeId,
          },
        },
        context,
        callback,
        prisma
      );

      // then
      expect(result?.elements.length).toEqual(2);
      expect(result?.elements).toEqual([
        expect.objectContaining({
          id: audiences[0].id,
        }),
        expect.objectContaining({
          id: audiences[2].id,
        }),
      ]);
    });
  });
});
