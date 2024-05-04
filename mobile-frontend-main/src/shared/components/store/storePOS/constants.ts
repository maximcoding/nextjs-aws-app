import envProvider from '../../../../utils/envProvider';

export const WEBHOOK_INTEGRATIONS = {
  SQUARE: 'square',
  CLOVER: 'clover',
};

export const SQUARE_APP_ID = envProvider.squareClientId;
export const SQUARE_CONNECT_URL = envProvider.squareConnectUrl;
export const SQUARE_REDIRECT_URI = encodeURIComponent(
  `${envProvider.apiDomain}/square/mobile/auth`
);
export const SQUARE_SCOPE =
  'MERCHANT_PROFILE_READ+CUSTOMERS_READ+ORDERS_READ+INVOICES_READ+PAYMENTS_READ';

export const CLOVER_CONNECT_URL = envProvider.cloverConnectUrl;
export const CLOVER_APP_ID = envProvider.cloverAppId;
export const CLOVER_REDIRECT_URI = encodeURIComponent(
  `${envProvider.apiDomain}/clover/mobile/auth`
);
