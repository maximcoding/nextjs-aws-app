import { Context, Callback } from 'aws-lambda';
import { getClient, CloverClient } from '/opt/nodejs/cloverClient';
import { CloverToken, GetCloverToken } from '../validators';

export const handler = async (
  event:
    | {
        arguments?: GetCloverToken;
      }
    | undefined,
  context: Context,
  callback: Callback,
  cloverClient?: CloverClient
): Promise<CloverToken | void> => {
  console.log(JSON.stringify(event), context);

  try {
    const { authCode } = GetCloverToken.parse(event?.arguments);

    const clover = await getClient(cloverClient);

    const token = await clover.getAccessToken(authCode);

    if (!token || !token.access_token) {
      throw new Error('Missing Clover long lived access token');
    }

    return {
      longLivedAccessToken: token.access_token,
    };
  } catch (error) {
    console.log('Failed to get Clover token: ', error.message);
    callback(error, null);
  }
};
