import { Context, Callback } from 'aws-lambda';
import { PosStatus, Address, getClient } from '@utils/prisma';
import { Merchant, Token } from '../SquareDTO';
import { Store } from '../../../store/validators';
import { GroupAndStore } from '../../../csrp/CsrpDTO';
import { Location } from '../../validators';
import { fromDBStoreToStoreDTO } from '../../../store/mappers';

export const handler = async (
  event: {
    store: {
      Payload: Store;
    };
    merchant: {
      Payload: Merchant;
    };
    squareToken: {
      Payload: Token;
    };
    groupAndStore: {
      Payload: GroupAndStore;
    };
    locations: {
      Payload: {
        count: number;
        locations: Location[];
      };
    };
  },
  context: Context,
  callback: Callback
): Promise<Store | undefined> => {
  console.log(event, context);

  try {
    const prisma = await getClient();

    if (!event.store.Payload.id) {
      throw new Error(
        `Missing store id parameter! (${event.groupAndStore.Payload.storeId})`
      );
    }

    // if there is only one location, choose it automatically
    const location =
      event.locations.Payload.count === 1
        ? event.locations.Payload.locations[0]
        : undefined;

    const address: Address | null = location
      ? {
          addressLine: location.address?.address || '',
          city: location.address?.locality || '',
          state: location.address?.administrativeDistrict || '',
          postalCode: location.address?.postalCode || '',
          country: location.address?.country || '',
          timeZone: location.timeZone,
        }
      : null;

    const store = await prisma.store.update({
      where: {
        id: event.store.Payload.id,
      },
      data: {
        address: location ? address : null,
        pos: {
          type: 'square',
          status: PosStatus.active,
          posData: {
            accessToken: event.squareToken.Payload.accessToken,
            expiresAt: event.squareToken.Payload.expiresAt,
            tokenType: event.squareToken.Payload.tokenType,
            refreshToken: event.squareToken.Payload.refreshToken,
            merchantId: event.merchant.Payload.id,
            locationId: location?.id,
          },
        },
      },
    });

    if (!store.pos) {
      console.log(`POS field empty. ${store}`);
      throw new Error('POS initialization failed!');
    }

    return fromDBStoreToStoreDTO(store);
  } catch (err) {
    console.log('Failed to create POS: ', err.message);
    callback(err, event);
    return;
  }
};
