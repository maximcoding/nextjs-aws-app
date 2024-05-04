import ObjectID from 'bson-objectid';
import { Context, Callback } from 'aws-lambda';
import { getClient, PosStatus } from '@utils/prisma';
import { getCurrencyUtils } from '@utils/currency-utils';
import { Store } from '../validators';
import { fromDBStoreToStoreDTO } from '../mappers';
import { ManualAddStoreInput } from '../../pos/validators';
import { DEFAULT_CURRENCY } from '../../../constants';

export type ManualAddStoresEvent = {
  arguments: {
    name: string;
    street: string;
    city: string;
    country: string;
    type: string;
    groupId: string;
    state: string;
  };
};

export const handler = async (
  event: ManualAddStoresEvent,
  context: Context,
  callback: Callback
): Promise<Store | void> => {
  console.log(JSON.stringify({ event, context }));

  try {
    const prisma = await getClient();

    const { name, street, city, country, type, groupId, state } =
      ManualAddStoreInput.parse(event.arguments);

    const storeId = new ObjectID().toHexString();

    let currency;
    if (country) {
      const currencyUtils = await getCurrencyUtils();

      currency = currencyUtils.getCurrencyForCountry(country);
    }

    await prisma.group.update({
      data: {
        stores: {
          create: {
            id: storeId,
            name,
            country,
            currency: currency || DEFAULT_CURRENCY,
            address: {
              addressLine: street,
              city,
              country,
              state: state || '',
              postalCode: '',
              timeZone: '',
            },
            pos: {
              type,
              status: PosStatus.active,
              isManuallyConnected: true,
            },
          },
        },
      },
      where: {
        id: groupId,
      },
    });

    const createdStore = await prisma.store.findUnique({
      where: { id: storeId },
    });

    if (!createdStore) {
      throw new Error('Cannot find created store');
    }

    return fromDBStoreToStoreDTO(createdStore);
  } catch (error) {
    console.error('Failed to manually add store: ', error.message);
    callback(error, event);
  }
};
