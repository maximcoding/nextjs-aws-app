export type XeCredentials = {
  apiId: string;
  apiKey: string;
};

export type CurrencyUtilsProps = XeCredentials;

export type CurrencyUtils = {
  getCurrencyForCountry: (countryCode: string) => string | null;
  convertFrom: (params: {
    from: string;
    to: string;
    amount: number;
  }) => Promise<number>;
};

export type ConversionResult = {
  from: string;
  amount: number;
  timestamp: string;
  to: Array<{
    quotecurrency: string;
    mid: number;
  }>;
};
