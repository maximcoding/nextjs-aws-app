import { Context } from 'aws-lambda';

import { ErrorCode } from '@utils/errors';
import { getClient } from '@utils/prisma';
import { fromDBGroupToGroup } from '../../../group/GroupDTO';
import { Group } from '../../../group/validators';

type Cause = {
  errorType: string;
  errorMessage: string;
  trace: string[];
};

export const handler = async (
  event: {
    arguments: {
      groupId: string;
      error: {
        Error: 'error';
        Cause: string;
      };
    };
  },
  context: Context
): Promise<Group> => {
  console.log(JSON.stringify({ event, context }));

  const cause: Cause = JSON.parse(event.arguments.error.Cause);

  if (cause.errorMessage !== ErrorCode.CUSTOM_INTEGRATION) {
    throw new Error(cause.errorMessage);
  }

  const prisma = await getClient();
  const groupId = event.arguments.groupId;

  const existingGroup = await prisma.group.findUnique({
    where: {
      id: groupId,
    },
  });

  if (!existingGroup) {
    throw new Error(`Group for provided ID (${groupId}) not found`);
  }

  const updatedGroup = await prisma.group.update({
    where: {
      id: groupId,
    },
    data: {
      socials: {
        set: [
          ...existingGroup.socials.filter(
            (existingSocial) => existingSocial.type !== 'facebook'
          ),
          {
            id: '64a1309fcc1c3f0008734705',
            type: 'facebook',
            accessToken:
              'EAAOuoiVKLyQBAHsuImMFN9zOEtRTyZAqDUWhGy8CzdIj2cY9ObguXtjThGjWcGRfwZBWnE3f0gyYwLTptVkKo371iQEt8HkSejB45YbzZCwAS124jdD62ml8ZAtGg669jjIm79X5Pj4Doqj109E7ZBIdbt07XAyFmSNEifMBKewZDZD',
            socialData: {
              pageToken:
                'EAAOuoiVKLyQBADZBBvdqFrIVn9SD0VvljcAZCQS6HnLmPBUrSCozdT96MrOeXL62782ICuSRQZCfNBnHz0B4eSfBgBfcVP8W6Y6h2rUUKVV1aeejrkU213qVBpW0nmdTQ43iDRhX7r5OW46iGRkMZBluEcGFajuzYGwflYuwhtoztMcYMB2ZA',
              pageId: '105100215740062',
              pageName: 'Rulrr Israel',
              fbUserId: '10228164967009604',
            },
          },
        ],
      },
      avatarUrl:
        'https://rulrrapistackprodwest1s3b-avatarprodwest19ee0b8f6-1ezihja6ehux8.s3.us-west-1.amazonaws.com/avatars/64a130a17ea92b000876310c.jpeg',
      deleted: false,
      partiallyIntegrated: true,
      businessName: 'Manual Connect',
    },
  });

  return fromDBGroupToGroup(updatedGroup, []);
};
