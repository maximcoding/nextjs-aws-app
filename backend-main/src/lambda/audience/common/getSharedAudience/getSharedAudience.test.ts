import { AudienceFilterType, PrismaClient, getClient } from '@utils/prisma';
import { Context } from 'aws-lambda';
import { handler as getSharedAudience } from '.';

describe('saveShareAudience', () => {
  let prisma: PrismaClient;

  const context = {} as Context;

  const callback = jest.fn();

  beforeAll(async () => {
    prisma = await getClient();

    await prisma.$transaction([prisma.sharedAudience.deleteMany()]);
  });

  afterEach(async () => {
    jest.resetAllMocks();
    await prisma.$transaction([prisma.sharedAudience.deleteMany()]);
  });

  afterAll(() => prisma.$disconnect());

  it('should return state audience for store', async () => {
    // given
    const sharedAudience = await prisma.sharedAudience.create({
      data: {
        name: 'audienceName',
        filterType: AudienceFilterType.state,
        filterValue: 'fl',
      },
    });

    const event = {
      arguments: {
        store: {
          id: 'storeId',
          address: {
            addressLine: 'store address',
            city: 'Camelot',
            state: 'FL',
            postalCode: '32013',
            country: 'US',
            timeZone: 'GMT-5',
          },
          groupId: 'groupId',
          conversionThreshold: '30',
        },
      },
    };

    // when
    const result = await getSharedAudience(event, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.objectContaining({
        id: sharedAudience.id,
      })
    );
  });

  it('should return country audience for store', async () => {
    // given
    const sharedAudience = await prisma.sharedAudience.create({
      data: {
        name: 'audienceName',
        filterType: AudienceFilterType.country,
        filterValue: 'pl',
      },
    });

    const event = {
      arguments: {
        store: {
          id: 'storeId',
          address: {
            addressLine: 'store address',
            city: 'Camelot',
            state: 'Silesia',
            postalCode: '32013',
            country: 'PL',
            timeZone: 'GMT-5',
          },
          groupId: 'groupId',
          conversionThreshold: '30',
        },
      },
    };

    // when
    const result = await getSharedAudience(event, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.objectContaining({
        id: sharedAudience.id,
      })
    );
  });

  it('should return null, if audience does not exists', async () => {
    // given
    const event = {
      arguments: {
        store: {
          id: 'storeId',
          address: {
            addressLine: 'store address',
            city: 'Camelot',
            state: 'FL',
            postalCode: '32013',
            country: 'US',
            timeZone: 'GMT-5',
          },
          groupId: 'groupId',
          conversionThreshold: '30',
        },
      },
    };

    // when
    const result = await getSharedAudience(event, context, callback, prisma);

    // then
    expect(result).toEqual(null);
  });

  it('should return null, if store has no address', async () => {
    // given
    const event = {
      arguments: {
        store: {
          id: 'storeId',
          address: {},
          groupId: 'groupId',
          conversionThreshold: '30',
        },
      },
    };

    // when
    const result = await getSharedAudience(event, context, callback, prisma);

    // then
    expect(result).toEqual(null);
  });
});
