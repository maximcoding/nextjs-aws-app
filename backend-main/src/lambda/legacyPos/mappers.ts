import { Store as DBStore } from '@utils/prisma';
import { LegacyPosStoreDetails, UpdateStoreDetails } from './validators';

export const fromUpdateStoreDetailsBodyToUpdateQuery = (
  updateBody: UpdateStoreDetails
) => ({
  name: updateBody.storeName,
  phoneNumber: updateBody.storePhoneNumber,
  currency: updateBody.storeCurrency,
  address: {
    addressLine: updateBody.storeAddress,
    city: updateBody.storeCity,
    state: updateBody.storeState,
    country: updateBody.storeCountryCode,
    postalCode: updateBody.storePostalCode,
  },
});

export const fromDBStoreToLegacyPosStoreDetails = (
  store: DBStore
): LegacyPosStoreDetails => ({
  greenInvoices: store.pos?.posData?.greenInvoices || false,
});
