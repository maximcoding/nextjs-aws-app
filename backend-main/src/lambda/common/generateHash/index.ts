import { Callback, Context } from 'aws-lambda';
import { CryptoUtils, getUtils } from '/opt/nodejs/cryptoUtils';

type GenerateHashEvent = {
  arguments?: {
    key: string;
  };
};

export const handler = async (
  event: GenerateHashEvent,
  context: Context,
  callback: Callback,
  cryptoUtils?: CryptoUtils
): Promise<string | void> => {
  console.log(JSON.stringify({ event, context }));

  try {
    const keyToHash = event.arguments?.key;

    if (!keyToHash) {
      throw new Error('Missing key to hash');
    }

    const crypto = await getUtils(cryptoUtils);

    return crypto.createHash(keyToHash);
  } catch (error) {
    console.error('Generating hash failed with an error: ', error.message);
    callback(error, null);
  }
};
