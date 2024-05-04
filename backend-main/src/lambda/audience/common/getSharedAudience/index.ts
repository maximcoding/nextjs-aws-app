import { Context, Callback } from 'aws-lambda';
import { getClient, PrismaClient } from '@utils/prisma';
import { SharedAudience } from '../../validators';
import { fromDBSharedAudiencetoSharedAudienceDTO } from '../../mappers';
import { Store } from '../../../store/validators';
import { getAudienceFiltersFromStore } from '../../utils/getAudienceFiltersFromStore';

export type GetSharedAudienceEvent = {
  arguments: {
    store: Store;
  };
};

export const handler = async (
  event: GetSharedAudienceEvent,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<SharedAudience | null | void> => {
  console.log(JSON.stringify(event), context);

  try {
    const prisma = await getClient(prismaClient);

    const store = Store.parse(event.arguments?.store);

    const filter = getAudienceFiltersFromStore(store)?.[0];

    if (!filter) {
      console.log('Filter not found for the store! Skipped...');
      return null;
    }

    const sharedAudience = await prisma.sharedAudience.findFirst({
      where: {
        filterType: filter.filterType,
        filterValue: filter.filterValue,
      },
    });

    if (!sharedAudience) {
      console.log(
        `Shared audience not found! (filter: ${JSON.stringify(filter)})`
      );
      return null;
    }

    return fromDBSharedAudiencetoSharedAudienceDTO(sharedAudience);
  } catch (err) {
    console.log('Failed to find audience: ', err.message);
    if (err.response) {
      console.log('Error response: ', err.response);
    }
    callback(err, event);
  }
};
