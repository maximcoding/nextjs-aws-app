import { Callback, Context } from 'aws-lambda';
import { fromSquareStoreLocationToStoreLocationDTO } from '../mappers';
import { Store, StoreLocation } from '../../../store/validators';
import { getSquareClient } from '@utils/square-client';

type SquareAuthRequestEvent = {
  store: {
    Payload: Store;
  };
};

export const handler = async (
  event: SquareAuthRequestEvent,
  _context: Context,
  callback: Callback
): Promise<StoreLocation | void> => {
  console.log(event, _context);

  const squareClient = await getSquareClient();

  try {
    if (
      !event?.store?.Payload.pos?.posData?.accessToken ||
      !event?.store?.Payload.pos?.posData?.locationId
    ) {
      console.log(
        'Missing Square access token or location ID parameter in the request'
      );
      throw new Error('Bad request');
    }

    const { accessToken, locationId } = event.store.Payload.pos.posData;

    const result = await squareClient.getLocation({
      customerAccessToken: accessToken,
      locationId: locationId,
    });

    if (result.errors && result.errors.length > 0) {
      console.log('Errors: ', JSON.stringify(result.errors));
      throw new Error('Failed to get Square store location');
    }

    if (!result.location) {
      console.log(
        'Could not find Square store location for given location ID: ',
        locationId
      );
      throw new Error('Failed to get Square store location');
    }

    return fromSquareStoreLocationToStoreLocationDTO(result.location);
  } catch (error) {
    callback(error, event);
  }
};
