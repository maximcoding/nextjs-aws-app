import { Context, Callback } from 'aws-lambda';
import { getClient } from '@utils/prisma';
import { fromDBGroupToGroup, Group } from '../GroupDTO';

export const handler = async (
  event: {
    input: { groupId: string };
  },
  context: Context,
  callback: Callback
) => {
  console.log(event, context);

  const prisma = await getClient();
  try {
    const result = await prisma.group.findFirst({
      where: {
        id: event.input.groupId,
      },
      include: {
        stores: true,
      },
    });

    if (!result) {
      console.log(`Group with ID ${event.input.groupId} not found`);
      throw new Error('Group not found');
    }

    return fromDBGroupToGroup(result, result?.stores) as Group;
  } catch (err) {
    console.log('Failed to get group: ', err.message);
    callback(err, event);
    return;
  }
};
