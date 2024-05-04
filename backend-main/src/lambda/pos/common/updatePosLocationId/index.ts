import { Context, Callback } from 'aws-lambda';
import { getClient, PrismaClient } from '@utils/prisma';
import { Location } from '../../validators';
import { ErrorCode } from '@utils/errors';
import { mapLocationAddressToDBAddress } from '../../mappers';
import { fromDBStoreToStoreDTO } from '../../../store/mappers';
import { Store } from '../../../store/validators';

export type UpdatePosLocationIdEvent = {
  arguments: {
    locations: Location[];
    storeId: string;
    locationId: string;
  };
};

export const handler = async (
  event: UpdatePosLocationIdEvent,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<Store | undefined> => {
  console.log(event, context);
  try {
    const prisma = await getClient(prismaClient);
    if (!event.arguments?.locations) {
      console.log(`Missing locations parameter: ${event.arguments?.storeId}`);
      throw new Error('Missing locations parameters');
    }
    const locations = event.arguments?.locations?.map((location) =>
      Location.parse(location)
    );

    const storeId = event.arguments?.storeId;

    if (!storeId) {
      console.log(`Missing storeId parameter: ${event.arguments?.storeId}`);
      throw new Error('Missing storeId parameters');
    }

    const locationId = event.arguments?.locationId;

    if (!locationId) {
      console.log(
        `Missing locationId parameter: ${event.arguments?.locationId}`
      );
      throw new Error('Missing locationId parameters');
    }

    const choosenLocation = locations.find(({ id }) => locationId === id);

    if (!choosenLocation) {
      console.log(
        `Location with that id was not found: locations ${JSON.stringify(
          locations
        )}`
      );
      throw new Error(ErrorCode.LOCATION_NOT_FOUND);
    }

    const address = choosenLocation.address
      ? mapLocationAddressToDBAddress(
          choosenLocation.address,
          choosenLocation.timeZone
        )
      : null;

    const updatedStore = await prisma.store.update({
      where: {
        id: storeId,
      },
      data: {
        // update address if possible
        ...(address ? { address } : {}),
        pos: {
          upsert: {
            set: null,
            update: {
              posData: {
                upsert: {
                  set: null,
                  update: {
                    locationId,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!updatedStore.pos) {
      console.log('Resulted pos is null! POS has not been initialized');
      throw new Error(ErrorCode.POS_NOT_INITIALIZED);
    }

    return fromDBStoreToStoreDTO(updatedStore);
  } catch (err) {
    console.log('Failed to update POS: ', err.message);
    callback(err, event);
    return;
  }
};
