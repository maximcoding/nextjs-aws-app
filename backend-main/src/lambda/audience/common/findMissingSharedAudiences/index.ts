import { Context, Callback } from 'aws-lambda';
import _groupBy from 'lodash/groupBy';
import { AudienceFilterType, getClient, PrismaClient } from '@utils/prisma';
import { Store } from '../../../store/validators';
import { CreateSharedAudience } from '../../validators';
import {
  getAudienceFiltersFromStore,
  AudienceFilter,
} from '../../utils/getAudienceFiltersFromStore';

export type FindMissingAudiencesEvent = {
  arguments: {
    store: Store;
  };
};

const getAudienceName = (filter: AudienceFilter) => {
  switch (filter.filterType) {
    case AudienceFilterType.state:
      return `Audience for state "${filter.filterValue}"`;
    case AudienceFilterType.country:
      return `Audience for country "${filter.filterValue}"`;
    default:
      return `Audience for "${filter.filterValue}"`;
  }
};

export const handler = async (
  event: FindMissingAudiencesEvent,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<CreateSharedAudience[] | void> => {
  console.log(JSON.stringify(event), context);

  try {
    const prisma = await getClient(prismaClient);

    const store = Store.parse(event.arguments?.store);

    const filters = getAudienceFiltersFromStore(store);

    if (!filters.length) {
      return [];
    }

    const groupedFilters = _groupBy(filters, ({ filterType }) => filterType);

    const where = Object.entries(groupedFilters)
      .map(([filterType, filters]) => ({
        filterType,
        filterValue: {
          in: filters.map(({ filterValue }) => filterValue),
        },
      }))
      .filter(
        (
          filter
        ): filter is { filterType: AudienceFilterType; filterValue: any } =>
          Boolean(filter)
      );

    const existingSharedAudiences = await prisma.sharedAudience.findMany({
      where: {
        OR: where,
      },
    });

    const missingFilterAudiences = filters.filter(
      ({ filterType, filterValue }) => {
        const foundAudience = existingSharedAudiences.find(
          (existingAudience) =>
            existingAudience.filterType === filterType &&
            existingAudience.filterValue === filterValue
        );

        return !foundAudience;
      }
    );

    return missingFilterAudiences.map((filter: AudienceFilter) => ({
      filterType: filter.filterType,
      filterValue: filter.filterValue,
      name: getAudienceName(filter),
      integrations: [],
    }));
  } catch (err) {
    console.log('Failed to find shared audience: ', err.message);
    if (err.response) {
      console.log('Error response: ', err.response);
    }
    callback(err, event);
  }
};
