import { Group as DBGroup, Store as DBStore } from '@utils/prisma';
import { Store } from '../store/StoreDTO';
import { Social } from '../social/validators';
import { fromDBSocialToSocial } from '../social/mappers';

export type Group = {
  id: string;
  businessName: string;
  createdAt: Date;
  updatedAt: Date | null;
  stores: Store[];
  socials: Social[];
  avatarUrl?: string | null;
  ownerId: string;
};

export const fromDBGroupToGroup = (
  dbGroup: DBGroup,
  stores: DBStore[]
): Group => {
  return {
    id: dbGroup.id,
    businessName: dbGroup.businessName || '',
    createdAt: dbGroup.createdAt,
    updatedAt: dbGroup.updatedAt,
    stores: stores.map((store) => ({
      id: store.id,
      name: dbGroup.businessName || '',
    })),
    socials: dbGroup.socials.map(fromDBSocialToSocial),
    avatarUrl: dbGroup.avatarUrl,
    ownerId: dbGroup.ownerId,
  };
};
