import { Callback, Context } from 'aws-lambda';
import { getSquareClient } from '@utils/square-client';
import { fromSquareObtainTokenResponseToToken, Token } from '../SquareDTO';

export const handler = async (
  event:
    | {
        arguments?: {
          refreshToken?: string;
        };
      }
    | undefined,
  context: Context,
  callback: Callback
): Promise<Token | void> => {
  console.log(event, context);

  try {
    if (!event?.arguments?.refreshToken) {
      console.log('Missing refresh token');
      throw new Error('Refresh Square token error - missing refresh token');
    }
    const squareClient = await getSquareClient();
    const refreshTokenResult = await squareClient.refreshToken({
      refreshToken: event.arguments.refreshToken,
    });

    console.log(
      'Refresh Square token result: ',
      JSON.stringify(refreshTokenResult)
    );

    if (refreshTokenResult.errors && refreshTokenResult.errors.length > 0) {
      console.log('Errors: ', JSON.stringify(refreshTokenResult.errors));
      throw new Error('Refresh Square token error - errors in response');
    }

    if (!refreshTokenResult.results) {
      console.log('Missing refresh token result');
      throw new Error('Refresh Square token error - missing result');
    }

    const newToken = fromSquareObtainTokenResponseToToken(
      refreshTokenResult.results
    );

    if (!newToken) {
      console.log('Missing Square token data');
      throw new Error(
        'Refresh Square token error - missing required token data'
      );
    }

    return newToken;
  } catch (error) {
    callback(error, null);
  }
};
