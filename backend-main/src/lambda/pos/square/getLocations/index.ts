import { Callback, Context } from 'aws-lambda';
import { Location } from '../../validators';
import { fromSquareLocationToLocation } from '../mappers';
import { ErrorCode } from '@utils/errors';
import { getSquareClient } from '@utils/square-client';

export type GetLocationsEvent = {
  arguments: {
    squareAccessToken: string;
  };
};

export type GetLocationsResult = {
  count: number;
  locations: Location[];
};

export const handler = async (
  event: GetLocationsEvent,
  _context: Context,
  callback: Callback
): Promise<GetLocationsResult | undefined> => {
  console.log(event, _context);

  const squareClient = await getSquareClient();

  try {
    if (!event?.arguments?.squareAccessToken) {
      console.log('Missing square access token in parameter');
      throw new Error('Bad request');
    }
    const result = await squareClient.getLocations({
      customerAccessToken: event.arguments.squareAccessToken,
    });

    if (result.errors && result.errors.length > 0) {
      console.log('Errors: ', JSON.stringify(result.errors));
      throw new Error(ErrorCode.SQUARE_LOCATIONS_NOT_FOUND);
    }

    if (!result.locations || result.locations.length <= 0) {
      console.log('Error: locations not found in the response');
      throw new Error(ErrorCode.SQUARE_LOCATIONS_NOT_FOUND);
    }

    const locations = result.locations
      .map(fromSquareLocationToLocation)
      .filter((location): location is Location => Boolean(location));

    return {
      count: locations.length,
      locations,
    };
  } catch (error) {
    callback(error, event);
    return;
  }
};
