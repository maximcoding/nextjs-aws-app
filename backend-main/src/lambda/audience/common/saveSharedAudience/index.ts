import { Context, Callback } from 'aws-lambda';
import { AudienceFilterType, getClient, PrismaClient } from '@utils/prisma';
import { CreateAudience, SharedAudience } from '../../validators';
import { fromDBSharedAudiencetoSharedAudienceDTO } from '../../mappers';

export type SaveSharedAudienceEvent = {
  arguments: {
    audience: CreateAudience;
    filterValue: string;
    filterType: AudienceFilterType;
  };
};

export const handler = async (
  event: SaveSharedAudienceEvent,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<SharedAudience | void> => {
  console.log(JSON.stringify(event), context);

  try {
    const prisma = await getClient(prismaClient);

    const audience = CreateAudience.parse(event.arguments?.audience);

    if (!event.arguments?.filterValue) {
      throw new Error('Shared audience is missing a filter');
    }

    if (!event.arguments?.filterType) {
      throw new Error('Shared audience is missing a filter type');
    }

    const sharedAudience = await prisma.sharedAudience.create({
      data: {
        name: audience.name,
        integrations: audience.integrations,
        filterType: event.arguments.filterType,
        filterValue: event.arguments.filterValue,
      },
    });

    return fromDBSharedAudiencetoSharedAudienceDTO(sharedAudience);
  } catch (err) {
    console.log('Failed to create audience in facebook: ', err.message);
    if (err.response) {
      console.log('Error response: ', err.response);
    }
    callback(err, event);
  }
};
