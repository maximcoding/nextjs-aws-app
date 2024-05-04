import { Context } from 'aws-lambda';
import { ZodError } from 'zod';
import {
  AudienceFilterType,
  clearAll,
  PrismaClient,
  clear,
  getClient,
} from '@utils/prisma';
import { handler as findMissingAudiences, FindMissingAudiencesEvent } from '.';

describe('findMissingAudiences()', () => {
  let prisma: PrismaClient;

  const context = {} as Context;

  const callback = jest.fn();

  beforeAll(async () => {
    prisma = await getClient();
    await clearAll(prisma);
  });

  afterEach(async () => {
    jest.resetAllMocks();
    await clear('SharedAudience', prisma);
  });

  afterAll(() => prisma.$disconnect());

  it('should return missing audiences for state, if store is located in the US', async () => {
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
    const result = await findMissingAudiences(event, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.arrayContaining([
        {
          filterType: AudienceFilterType.state,
          filterValue: 'fl',
          name: 'Audience for state "fl"',
          integrations: [],
        },
      ])
    );
  });

  it('should return missing audiences for country, if store is NOT located in the US', async () => {
    // given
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
    const result = await findMissingAudiences(event, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.arrayContaining([
        {
          filterType: AudienceFilterType.country,
          filterValue: 'pl',
          name: 'Audience for country "pl"',
          integrations: [],
        },
      ])
    );
  });

  it('should return empty array, if audience for given state already exists', async () => {
    // given
    await prisma.sharedAudience.create({
      data: {
        filterType: AudienceFilterType.state,
        filterValue: 'fl',
        name: 'Already Existing audience',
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
            country: 'us',
            timeZone: 'GMT-5',
          },
          groupId: 'groupId',
          conversionThreshold: '30',
        },
      },
    };

    // when
    const result = await findMissingAudiences(event, context, callback, prisma);

    // then
    expect(result).toEqual([]);
  });

  it('should return empty array, if audience for given country already exists', async () => {
    // given
    await prisma.sharedAudience.create({
      data: {
        filterType: AudienceFilterType.country,
        filterValue: 'pl',
        name: 'Already Existing audience',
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
            country: 'pl',
            timeZone: 'GMT-5',
          },
          groupId: 'groupId',
          conversionThreshold: '30',
        },
      },
    };

    // when
    const result = await findMissingAudiences(event, context, callback, prisma);

    // then
    expect(result).toEqual([]);
  });

  it('should return empty array, if store is missing state', async () => {
    // given
    const event = {
      arguments: {
        store: {
          id: 'storeId',
          address: {
            addressLine: 'store address',
            city: 'Camelot',
            postalCode: '32013',
            country: 'us',
            timeZone: 'GMT-5',
          },
          groupId: 'groupId',
          conversionThreshold: '30',
        },
      },
    };

    // when
    const result = await findMissingAudiences(event, context, callback, prisma);

    // then
    expect(result).toEqual([]);
  });

  it('should return empty array, if store is missing country', async () => {
    // given
    const event = {
      arguments: {
        store: {
          id: 'storeId',
          address: {
            addressLine: 'store address',
            city: 'Camelot',
            postalCode: '32013',
            timeZone: 'GMT-5',
          },
          groupId: 'groupId',
          conversionThreshold: '30',
        },
      },
    };

    // when
    const result = await findMissingAudiences(event, context, callback, prisma);

    // then
    expect(result).toEqual([]);
  });

  it('should throw validation error, if payload is missing store', async () => {
    // when
    await findMissingAudiences(
      {} as FindMissingAudiencesEvent,
      context,
      callback,
      prisma
    );

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.any(ZodError),
      expect.anything()
    );
  });
});
