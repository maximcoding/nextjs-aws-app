import { getClient as getSsmClient } from '@utils/ssm-provider';
import { MapsApiKey, MapsClient } from './types';
import mapsClientFactory from './';

export const getMapsClient = async (
  mapsClient?: MapsClient
): Promise<MapsClient> => {
  if (mapsClient) {
    return mapsClient;
  }

  const ssmClient = getSsmClient();

  const mapsApiKey = await ssmClient.getSecret<MapsApiKey>(
    'GooglePlacesApiKey'
  );

  if (!mapsApiKey) {
    throw new Error('Missing Maps Api Key');
  }

  return mapsClientFactory({ apiKey: mapsApiKey });
};
