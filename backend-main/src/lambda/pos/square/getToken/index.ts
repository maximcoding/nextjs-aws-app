import { Callback, Context } from 'aws-lambda';
import {
  AddTokenInput,
  fromSquareObtainTokenResponseToToken,
  Token,
} from '../SquareDTO';
import { getSquareClient } from '@utils/square-client';

type SquareGetTokenEvent = {
  input: AddTokenInput;
};

export const handler = async (
  event: SquareGetTokenEvent,
  _context: Context,
  callback: Callback
): Promise<Token | undefined> => {
  console.log(event, _context);

  try {
    if (!event?.input.shortLivedToken) {
      console.log('Missing parameter in request');
      throw new Error('Bad request');
    }
    const squareClient = await getSquareClient();
    const result = await squareClient.getToken({
      shortLivedToken: event.input.shortLivedToken,
    });

    console.log('getToken result: ', result);

    if (result.errors && result.errors.length > 0) {
      console.log('Errors: ', JSON.stringify(result.errors));
      throw new Error('Failed to get square token');
    }

    if (!result.results) {
      console.log('Error: token in results not found');
      throw new Error('Failed to get square token');
    }

    const token = fromSquareObtainTokenResponseToToken(result.results);

    if (!token) {
      console.log('Error: token in missing required fields');
      throw new Error('Failed to get square token');
    }

    return token;
  } catch (error) {
    callback(error, event);
    return;
  }
};
