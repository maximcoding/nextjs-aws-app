import {
  ObtainTokenResponse,
  Merchant as SquareMerchant,
} from '@utils/square-client';

export type SquareNotificationEventInput = {
  locationId: string;
  remoteCustomerId: string | null;
  remoteOrderId: string;
  eventType: 'created' | 'updated';
};

export type AddTokenInput = {
  shortLivedToken: string;
  csrpCode: string;
};

export type Token = {
  accessToken: string;
  tokenType: string;
  expiresAt: Date;
  merchantId: string;
  refreshToken: string;
};

export type Merchant = {
  id: string;
  businessName: string;
  country: string;
  currency: string;
  status: string;
};

export type GetSquareStoresLocationsInput = {
  storeId: string;
};

export const fromSquareObtainTokenResponseToToken = (
  tokenResponse: ObtainTokenResponse
): Token | null => {
  if (
    tokenResponse.accessToken &&
    tokenResponse.tokenType &&
    tokenResponse.expiresAt &&
    tokenResponse.merchantId &&
    tokenResponse.refreshToken
  ) {
    return {
      accessToken: tokenResponse.accessToken,
      tokenType: tokenResponse.tokenType,
      expiresAt: new Date(tokenResponse.expiresAt),
      merchantId: tokenResponse.merchantId,
      refreshToken: tokenResponse.refreshToken,
    };
  }

  return null;
};

export const fromSquareMerchantToMerchant = (
  squareMerchant: SquareMerchant,
  countryCurrency: string
): Merchant | null => {
  const { id, businessName, status, currency, country } = squareMerchant;

  if (!id || !businessName || !status) {
    return null;
  }

  return {
    id,
    businessName,
    country,
    currency: currency || countryCurrency,
    status,
  };
};
