import { Store as DBStore } from '@utils/prisma';
import { Store, StoreLocation } from './validators';
import { Pos } from '../pos/validators';

export const fromDBStoreToStoreLocationDTO = (
  store: DBStore
): StoreLocation => ({
  addressLine: store.address?.addressLine,
  city: store.address?.city,
  state: store.address?.state,
  postalCode: store.address?.postalCode,
  country: store.address?.country,
  timeZone: store.address?.timeZone,
});

export const fromDBStoreToStoreDTO = (store: DBStore): Store => {
  const pos: Pos | null = store.pos
    ? {
        type: store.pos.type,
        status: store.pos.status,
        isManuallyConnected: store.pos.isManuallyConnected,
        posData: store.pos.posData
          ? {
              accessToken: store.pos.posData.accessToken,
              expiresAt: store.pos.posData.expiresAt,
              tokenType: store.pos.posData.tokenType,
              merchantId: store.pos.posData.merchantId,
              locationId: store.pos.posData.locationId,
              refreshToken: store.pos.posData.refreshToken,
            }
          : null,
      }
    : null;

  return {
    id: store.id,
    name: store.name,
    groupId: store.groupId,
    pos,
    address: fromDBStoreToStoreLocationDTO(store),
    phoneNumber: store.phoneNumber,
    currency: store.currency,
    country: store.country,
    conversionThreshold: store.conversionThreshold,
  };
};
