import { squareClientMock } from '@utils/square-client/__mocks__/squareClientMock';
import { Context } from 'aws-lambda';

jest.mock('@utils/square-client', () => ({
  getSquareClient: () => squareClientMock,
}));

import { handler as getLocations, GetLocationsEvent } from './';

describe('getLocations', () => {
  afterEach(() => {
    jest.resetAllMocks();
  });

  const context = {} as Context;

  const callback = jest.fn();

  it('should return Locations', async () => {
    // given
    const locationsPayload = [
      {
        id: 'square-locations-id-1',
        name: 'Johns Pizza 1',
        businessName: 'Johns Pizza',
        address: {
          addressLine1: '1600 Pennsylvania Avenue NW',
          administrativeDistrictLevel1: 'DC',
          locality: 'Washington',
          postalCode: '20500',
          country: 'US',
          firstName: 'John',
          lastName: 'Doe',
        },
        phoneNumber: '0987654321',
        timezone: 'GMT-5',
      },
      {
        id: 'square-locations-id-2',
        name: 'Johns Pizza 2',
        businessName: 'Johns Pizza Beta',
        address: {
          addressLine1: '705 W Colonial Dr',
          administrativeDistrictLevel1: 'FL',
          locality: 'Orlando',
          postalCode: '32804',
          country: 'US',
          firstName: 'John',
          lastName: 'Doe',
        },
        phoneNumber: '0987654321',
        timezone: 'GMT-5',
      },
    ];
    squareClientMock.getLocations.mockResolvedValue({
      locations: locationsPayload,
    });

    const squareAccessToken = 'square-token';

    const event = {
      arguments: {
        squareAccessToken,
      },
    };

    // when
    const result = await getLocations(event, context, callback);

    // then
    expect(result).toEqual({
      count: 2,
      locations: expect.arrayContaining([
        {
          address: {
            address: '1600 Pennsylvania Avenue NW',
            administrativeDistrict: 'DC',
            country: 'US',
            firstName: 'John',
            lastName: 'Doe',
            locality: 'Washington',
            postalCode: '20500',
            sublocality: '',
          },
          businessName: 'Johns Pizza',
          id: 'square-locations-id-1',
          name: 'Johns Pizza 1',
          phoneNumber: '0987654321',
          timeZone: 'GMT-5',
        },
        {
          address: {
            address: '705 W Colonial Dr',
            administrativeDistrict: 'FL',
            country: 'US',
            firstName: 'John',
            lastName: 'Doe',
            locality: 'Orlando',
            postalCode: '32804',
            sublocality: '',
          },
          businessName: 'Johns Pizza Beta',
          id: 'square-locations-id-2',
          name: 'Johns Pizza 2',
          phoneNumber: '0987654321',
          timeZone: 'GMT-5',
        },
      ]),
    });
  });

  it('should throw an error, when no location were found', async () => {
    // given
    const locationsPayload = [] as const;
    squareClientMock.getLocations.mockResolvedValue({
      locations: locationsPayload,
    });

    const squareAccessToken = 'square-token';

    const event = {
      arguments: {
        squareAccessToken,
      },
    };

    // when
    await getLocations(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('SQUARE_LOCATIONS_NOT_FOUND'),
      }),
      expect.anything()
    );
  });

  it('should throw an error, when no location were found', async () => {
    // given
    squareClientMock.getLocations.mockResolvedValue({
      errors: ['Error from Square'],
    });

    const squareAccessToken = 'square-token';

    const event = {
      arguments: {
        squareAccessToken,
      },
    };

    // when
    await getLocations(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('SQUARE_LOCATIONS_NOT_FOUND'),
      }),
      expect.anything()
    );
  });

  it('should throw error, if missing square access token in parameters', async () => {
    // given
    // when
    await getLocations({} as GetLocationsEvent, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Bad request'),
      }),
      expect.anything()
    );
  });
});
