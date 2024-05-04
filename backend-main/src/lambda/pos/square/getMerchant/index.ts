import { Callback, Context } from 'aws-lambda';
import { getSquareClient } from '@utils/square-client';
import { getCurrencyUtils } from '@utils/currency-utils';
import { Merchant, fromSquareMerchantToMerchant } from '../SquareDTO';
import { DEFAULT_CURRENCY } from '../../../../constants';

type SquareGetMerchantEvent = {
  arguments: {
    merchantId: string;
    accessToken: string;
  };
};

export const handler = async (
  event: SquareGetMerchantEvent,
  context: Context,
  callback: Callback
): Promise<Merchant | void> => {
  console.log(JSON.stringify({ event, context }));

  try {
    const squareClient = await getSquareClient();

    if (!event.arguments.merchantId || !event.arguments.accessToken) {
      throw new Error('Missing required params');
    }

    const result = await squareClient.getMerchant({
      merchantId: event.arguments.merchantId,
      customerAccessToken: event.arguments.accessToken,
    });

    console.log('Getting Square merchant result: ', JSON.stringify(result));

    if (result.errors && result.errors.length > 0) {
      console.error('Square errors: ', JSON.stringify(result.errors));

      throw new Error('Received errors from Square');
    }

    if (!result.merchant) {
      throw new Error('Merchant not found in response');
    }

    const currencyUtils = await getCurrencyUtils();

    const countryCode = result.merchant.country;
    const countryCurrency =
      currencyUtils.getCurrencyForCountry(countryCode) || DEFAULT_CURRENCY;

    const merchant = fromSquareMerchantToMerchant(
      result.merchant,
      countryCurrency
    );

    if (!merchant) {
      throw new Error('Missing merchant required params');
    }

    return merchant;
  } catch (error) {
    console.error(
      'Getting Square merchant failed with an error: ',
      error.message
    );

    callback(error, event);
  }
};
