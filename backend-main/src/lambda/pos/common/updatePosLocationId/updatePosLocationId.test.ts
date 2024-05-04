import { Context } from 'aws-lambda';
import ObjectID from 'bson-objectid';
import { PosStatus, PrismaClient, getClient } from '@utils/prisma';
import { handler as updatePosLocationId, UpdatePosLocationIdEvent } from './';

describe('updatePosLocationId', () => {
  let prismaClient: PrismaClient;

  const context = {} as Context;

  const callback = jest.fn();

  beforeAll(async () => {
    prismaClient = await getClient();
  });

  afterEach(() => jest.resetAllMocks());

  afterAll(() => prismaClient.$disconnect());

  it('should update location id and return POS', async () => {
    // given
    const store = await prismaClient.store.create({
      data: {
        currency: 'USD',
        groupId: new ObjectID().toHexString(),
        pos: {
          type: 'square',
          status: PosStatus.active,
          posData: {
            accessToken: 'access-token',
          },
        },
      },
    });

    const locations = [
      {
        id: 'location-id-1',
        name: 'Location 1',
        timeZone: 'GMT',
      },
      {
        id: 'location-id-2',
        name: 'Location 2',
        timeZone: 'GMT+1',
      },
    ];

    const locationId = 'location-id-1';

    const event = {
      arguments: {
        storeId: store.id,
        locations,
        locationId,
      },
    };

    // when
    const result = await updatePosLocationId(
      event,
      context,
      callback,
      prismaClient
    );

    // then
    expect(result).toEqual(
      expect.objectContaining({
        id: store.id,
        pos: expect.objectContaining({
          isManuallyConnected: false,
          status: 'active',
          type: 'square',
          posData: expect.objectContaining({
            accessToken: 'access-token',
            merchantId: null,
            locationId: 'location-id-1',
            expiresAt: null,
            tokenType: null,
          }),
        }),
      })
    );
  });

  it('should update address of store, if choosend location contains it', async () => {
    // given
    const store = await prismaClient.store.create({
      data: {
        currency: 'USD',
        groupId: new ObjectID().toHexString(),
        pos: {
          type: 'square',
          status: PosStatus.active,
          posData: {
            accessToken: 'access-token',
          },
        },
      },
    });

    const locations = [
      {
        id: 'location-id-1',
        name: 'Location 1',
        timeZone: 'GMT',
        address: {
          address: 'my street',
          sublocality: '',
          locality: 'gliwice',
          administrativeDistrict: 'silesia',
          postalCode: '44-100',
          country: 'pl',
        },
      },
    ];

    const locationId = 'location-id-1';

    const event = {
      arguments: {
        storeId: store.id,
        locations,
        locationId,
      },
    };

    // when
    await updatePosLocationId(event, context, callback, prismaClient);

    // then
    const updatedStore = await prismaClient.store.findUnique({
      where: {
        id: store.id,
      },
    });

    expect(updatedStore?.address).toEqual({
      addressLine: 'my street',
      city: 'gliwice',
      state: 'silesia',
      postalCode: '44-100',
      country: 'pl',
      timeZone: 'GMT',
    });
  });

  it('should NOT update address of store, if choosed location doesnt contains it', async () => {
    // given
    const store = await prismaClient.store.create({
      data: {
        currency: 'USD',
        groupId: new ObjectID().toHexString(),
        address: {
          addressLine: 'my street',
          city: 'gliwice',
          state: 'silesia',
          postalCode: '44-100',
          country: 'pl',
          timeZone: 'GMT',
        },
        pos: {
          type: 'square',
          status: PosStatus.active,
          posData: {
            accessToken: 'access-token',
          },
        },
      },
    });

    const locations = [
      {
        id: 'location-id-1',
        name: 'Location 1',
        timeZone: 'GMT',
      },
    ];

    const locationId = 'location-id-1';

    const event = {
      arguments: {
        storeId: store.id,
        locations,
        locationId,
      },
    };

    // when
    await updatePosLocationId(event, context, callback, prismaClient);

    // then
    const updatedStore = await prismaClient.store.findUnique({
      where: {
        id: store.id,
      },
    });

    expect(updatedStore?.address).toEqual(store.address);
  });

  it('should throw as error, if choosen location is not found on the locations list', async () => {
    // given
    const locations = [
      {
        id: 'location-id-1',
        name: 'Location 1',
        timeZone: 'GMT',
      },
    ];

    const locationId = 'location-id-2';

    const event = {
      arguments: {
        storeId: 'store-id',
        locations,
        locationId,
      },
    };

    // when
    await updatePosLocationId(event, context, callback, prismaClient);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('LOCATION_NOT_FOUND'),
      }),
      expect.anything()
    );
  });

  it('should throw as error, if missing locationId in parameters', async () => {
    // given
    const locations = [
      {
        id: 'location-id-1',
        name: 'Location 1',
        timeZone: 'GMT',
      },
    ];

    const event = {
      arguments: {
        storeId: 'store-id',
        locations,
        locationId: null,
      } as {
        storeId: string;
      },
    };

    // when
    await updatePosLocationId(
      event as UpdatePosLocationIdEvent,
      context,
      callback,
      prismaClient
    );

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Missing locationId parameters'),
      }),
      expect.anything()
    );
  });

  it('should throw as error, if store id is missing in parameters', async () => {
    // given
    const locations = [
      {
        id: 'location-id-1',
        name: 'Location 1',
        timeZone: 'GMT',
      },
    ];

    const event = {
      arguments: {
        storeId: null,
        locations,
        locationId: 'location-id-1',
      } as {
        locationId: string;
      },
    };

    // when
    await updatePosLocationId(
      event as UpdatePosLocationIdEvent,
      context,
      callback,
      prismaClient
    );

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Missing storeId parameters'),
      }),
      expect.anything()
    );
  });

  it('should throw validation error, if locations list is missing', async () => {
    // given
    const event = {
      arguments: {
        storeId: 'store-id',
        locationId: 'location-id-1',
      } as {
        locationId: string;
      },
    };

    // when
    await updatePosLocationId(
      event as UpdatePosLocationIdEvent,
      context,
      callback,
      prismaClient
    );

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Missing locations parameters'),
      }),
      expect.anything()
    );
  });
});
