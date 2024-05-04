import { getClient as getSsmClient } from '@utils/ssm-provider';
import getCryptoUtils, { CryptoUtils } from '@utils/crypto-utils';

export * from '@utils/crypto-utils';

const cryptoUtilsFactory = async (): Promise<CryptoUtils> => {
  const ssmClient = getSsmClient();

  const [hmacSecret, facebookAppSecret] = await Promise.all([
    ssmClient.getSecret<string>('HmacSecret'),
    ssmClient.getSecret<string>('facebook-client-secret'),
  ]);

  if (!hmacSecret || !facebookAppSecret) {
    throw new Error('Missing hmac secret');
  }

  return getCryptoUtils({ hmacSecret, facebookAppSecret });
};

export const getUtils = async (cryptoUtils?: CryptoUtils) => {
  if (cryptoUtils) {
    return cryptoUtils;
  }

  return await cryptoUtilsFactory();
};

export default cryptoUtilsFactory;
