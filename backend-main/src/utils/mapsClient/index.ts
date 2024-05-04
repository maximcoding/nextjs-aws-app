import { Client } from '@googlemaps/google-maps-services-js';
import { MapsClient, MapsServiceParams } from './types';

export { getMapsClient } from './getMapsClient';

export default (params: MapsServiceParams): MapsClient => {
  if (!params.apiKey) {
    throw new Error('Missing required parameters');
  }

  const mapsClient = new Client();

  return {
    getAddressLatLng: async (address) => {
      const result = await mapsClient.geocode({
        params: {
          key: params.apiKey,
          address,
        },
      });

      if (result.data.error_message) {
        console.log('Request status: ', result.data.status);
        throw new Error(result.data.error_message);
      }

      const [firstGeocode] = result.data.results;
      console.log('Using first geocode: ', JSON.stringify(firstGeocode));

      return {
        lat: firstGeocode.geometry.location.lat,
        lng: firstGeocode.geometry.location.lng,
      };
    },
  };
};
