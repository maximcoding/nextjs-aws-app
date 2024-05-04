import { Callback, Context } from 'aws-lambda';
import { getMapsClient } from '@utils/maps-client';
import { GetAddressLatLng } from '../validators';

type GetAddressLatLngEvent = {
  arguments?: {
    address: GetAddressLatLng;
  };
};

export const handler = async (
  event: GetAddressLatLngEvent,
  context: Context,
  callback: Callback
): Promise<{ lat: number; lng: number } | void | null> => {
  console.log(JSON.stringify(event), context);

  try {
    const address = GetAddressLatLng.parse(event.arguments?.address);

    const addressQuery = [
      address.addressLine,
      address.city,
      address.country,
      address.state,
    ]
      .filter((addressPart) => Boolean(addressPart))
      .join(', ');

    if (!addressQuery) {
      console.log('Address not provided');
      return null;
    }

    const mapsClient = await getMapsClient();

    const result = await mapsClient.getAddressLatLng(addressQuery);

    console.log('Address lat lng: ', JSON.stringify(result));

    if (!result) {
      console.log('Could not find lat and lng for address: ', addressQuery);
      return null;
    }

    return result;
  } catch (error) {
    console.log(
      'Getting address latitude and longitude failed with an error: ',
      error.message
    );
    callback(error, null);
  }
};
