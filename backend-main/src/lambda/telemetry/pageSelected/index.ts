import { Context, Callback } from 'aws-lambda';

import { PrismaClient, getClient } from '@utils/prisma';

import telemetry from '../utils';
import type { SocialData as SocialDataType } from '../../social/validators';
import { PageSelectedSchema } from '../validators';

export const handler = async (
  event: {
    arguments: { groupId: string; socialData: SocialDataType };
  },
  context: Context,
  _callback: Callback,
  prismaClient?: PrismaClient
) => {
  console.log({ event, context });

  const prisma = await getClient(prismaClient);
  const group = await prisma.group.findFirst({
    where: { id: event.arguments.groupId },
  });

  if (!group) {
    console.log(`CANNOT FIND GROUP BY ID: ${event.arguments.groupId}`, {
      event: JSON.stringify(event),
    });
    throw new Error('CANNOT FIND GROUP');
  }

  const payload = PageSelectedSchema.parse({
    pageName: event.arguments.socialData.pageName,
    pageId: event.arguments.socialData.pageId,
    type: event.arguments.socialData?.fbUserId ? 'facebook' : 'instagram',
    id: group?.ownerId,
    groupId: event.arguments.groupId,
  });

  await telemetry.pageSelected(payload);
};
