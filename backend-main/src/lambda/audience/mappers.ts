import {
  SharedAudience as DBSharedAudience,
  StoreAudience as DBStoreAudience,
} from '@utils/prisma';
import { SharedAudience, StoreAudience } from './validators';

export const fromDBSharedAudiencetoSharedAudienceDTO = (
  dbAudience: DBSharedAudience
): SharedAudience => {
  return {
    id: dbAudience.id,
    name: dbAudience.name,
    filterType: dbAudience.filterType,
    filterValue: dbAudience.filterValue,
    integrations: dbAudience.integrations,
    createdAt: dbAudience.createdAt,
    updatedAt: dbAudience.updatedAt,
    audienceUpdatedAt: dbAudience.audienceUpdatedAt,
  };
};

export const fromDBStoreAudiencetoStoreAudienceDTO = (
  dbAudience: DBStoreAudience
): StoreAudience => {
  return {
    id: dbAudience.id,
    name: dbAudience.name,
    integrations: dbAudience.integrations,
    createdAt: dbAudience.createdAt,
    updatedAt: dbAudience.updatedAt,
    audienceUpdatedAt: dbAudience.audienceUpdatedAt,
    storeId: dbAudience.storeId,
  };
};
