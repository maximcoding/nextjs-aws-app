import countryToCurrency from 'country-to-currency';
import { getClient as getSsmClient } from '@utils/ssm-provider';
import httpClient from '@utils/http-client';
import {
  ConversionResult,
  CurrencyUtils,
  CurrencyUtilsProps,
  XeCredentials,
} from './types';

export * from './types';

type CountryToCurrency = typeof countryToCurrency;

export const currencyUtils = ({
  apiId,
  apiKey,
}: CurrencyUtilsProps): CurrencyUtils => {
  if (!apiId || !apiKey) {
    throw new Error('Missing API ID | Key');
  }

  const encodedApiCredentials = Buffer.from(`${apiId}:${apiKey}`).toString(
    'base64'
  );

  return {
    getCurrencyForCountry: (countryCode) =>
      countryToCurrency[countryCode as keyof CountryToCurrency] || null,
    convertFrom: async ({ from, to, amount }) => {
      if (!from || !to || !amount) {
        throw new Error('Missing required params');
      }

      const conversionAmount = amount / 100;

      const conversionResult = await httpClient.get<ConversionResult>(
        `https://xecdapi.xe.com/v1/convert_from?from=${from}&to=${to}&amount=${conversionAmount}&decimal_places=2`,
        {
          headers: {
            Authorization: `Basic ${encodedApiCredentials}`,
          },
        }
      );

      console.log(
        'Conversion API response: ',
        JSON.stringify(conversionResult.data)
      );

      if (conversionResult.data.to.length > 1) {
        throw new Error('Multiple conversion results');
      }

      const [convertedAmount] = conversionResult.data.to;

      console.log('Conversion: ', JSON.stringify(convertedAmount));

      if (convertedAmount.quotecurrency !== to) {
        throw new Error('Invalid conversion result');
      }

      return convertedAmount.mid * 100;
    },
  };
};

export const getCurrencyUtils = async (_currencyUtils?: CurrencyUtils) => {
  if (_currencyUtils) {
    return _currencyUtils;
  }

  const ssmProvider = getSsmClient();
  const xeCredentials = await ssmProvider.getSecret<XeCredentials>(
    'XeCredentials',
    true
  );

  if (!xeCredentials) {
    throw new Error('API credentials not found');
  }

  if (typeof xeCredentials === 'string') {
    throw new Error('Invalid API credentials format');
  }

  return currencyUtils(xeCredentials);
};
