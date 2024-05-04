import { Group as DBGroup } from '@utils/prisma';
import { GroupSocials } from './validators';

export const fromDBGroupToGroupSocialsDTO = (group: DBGroup): GroupSocials =>
  group.socials.reduce(
    (acc, social) => ({
      ...acc,
      [social.type]: social,
    }),
    {
      facebook: null,
      instagram: null,
    }
  );
