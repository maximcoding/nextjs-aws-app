import { Callback, Context } from 'aws-lambda';
import { CloverClient, getClient } from '/opt/nodejs/cloverClient';
import { getCurrencyUtils } from '@utils/currency-utils';
import { CloverMerchant, GetCloverMerchant } from '../validators';
import { fromCloverMerchantResponseToCloverMerchant } from '../mappers';
import { DEFAULT_CURRENCY } from '../../../../constants';

export const handler = async (
  event:
    | {
        arguments?: GetCloverMerchant;
      }
    | undefined,
  context: Context,
  callback: Callback,
  cloverClient?: CloverClient
): Promise<CloverMerchant | void> => {
  console.log(JSON.stringify({ event, context }));

  try {
    const { longLivedAccessToken, merchantId } = GetCloverMerchant.parse(
      event?.arguments
    );

    const clover = await getClient(cloverClient);

    const merchantData = await clover.getMerchant(
      merchantId,
      longLivedAccessToken
    );

    if (!merchantData) {
      throw new Error('Missing merchant data');
    }

    const countryCode = merchantData.address?.country;
    let countryCurrency;

    if (countryCode) {
      const currencyUtils = await getCurrencyUtils();

      countryCurrency = currencyUtils.getCurrencyForCountry(countryCode);
    }

    return fromCloverMerchantResponseToCloverMerchant(
      merchantData,
      countryCurrency || DEFAULT_CURRENCY
    );
  } catch (error) {
    console.error('Failed to get Clover merchant: ', error.message);
    callback(error, null);
  }
};
