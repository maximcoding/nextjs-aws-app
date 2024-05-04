import { Context, Callback } from 'aws-lambda';
import { PrismaClient, getClient } from '@utils/prisma';

import telemetry from '../utils';
import { ContentSelectedSchema } from '../validators';

export const handler = async (
  event: {
    arguments: { groupId: string; posts: unknown[] };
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

  const data = {
    posts: event.arguments.posts.length,
    id: group?.ownerId,
  };

  ContentSelectedSchema.parse(data);

  await telemetry.contentSelected(data);
};
