import { createHmac } from 'crypto';
import { CryptoUtils, CryptoUtilsParams } from './types';

export * from './types';

const cryptoUtils = ({
  hmacSecret,
  facebookAppSecret,
}: CryptoUtilsParams): CryptoUtils => {
  if (!hmacSecret) {
    throw new Error('Missing required params');
  }

  return {
    createHash: (key) =>
      createHmac('sha256', hmacSecret).update(key).digest('hex'),
    createFacebookHash: (key) =>
      createHmac('sha256', facebookAppSecret).update(key).digest('hex'),
  };
};

export default cryptoUtils;
