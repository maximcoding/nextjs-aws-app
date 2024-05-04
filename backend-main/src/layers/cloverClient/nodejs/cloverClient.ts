import { getClient as getSsmClient } from '@utils/ssm-provider';
import getCloverClient, { CloverClient } from '@utils/clover-client';
import { CloverCredentials } from './validators';

export * from '@utils/clover-client';

const SANDBOX_API_URL = 'https://sandbox.dev.clover.com';
const PROD_US_API_URL = 'https://www.clover.com';
const PROD_EU_API_URL = 'https://eu.clover.com/';

const cloverClientFactory = async (): Promise<CloverClient> => {
  // retrieve secrets and configurations
  const ssmClient = getSsmClient();

  const cloverCredentials = await ssmClient.getSecret<CloverCredentials>(
    'CloverCredentials',
    true
  );

  if (!cloverCredentials || typeof cloverCredentials === 'string') {
    throw new Error('Missing Clover Credentials');
  }

  const { appId, appSecret, env } = CloverCredentials.parse(cloverCredentials);

  const apiUrl = {
    'prod-us': PROD_US_API_URL,
    'prod-eu': PROD_EU_API_URL,
    sandbox: SANDBOX_API_URL,
  }[env] as string;

  return getCloverClient({ apiUrl, appId, appSecret });
};

let _cloverClient: CloverClient;

export const getClient = async (cloverClient?: CloverClient) => {
  if (cloverClient) {
    return cloverClient;
  }

  if (!_cloverClient) {
    _cloverClient = await cloverClientFactory();
  }

  return _cloverClient;
};

export default cloverClientFactory;
