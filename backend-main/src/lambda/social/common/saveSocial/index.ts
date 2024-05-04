import { Context, Callback } from 'aws-lambda';
import { getClient, PrismaClient } from '@utils/prisma';
import { Social } from '../../validators';
export interface SaveSocialEvent {
  arguments: {
    social: Social;
    groupId: string;
  };
}

export const handler = async (
  event: SaveSocialEvent,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<Social | void> => {
  console.log(event, context);
  try {
    const prisma = await getClient(prismaClient);

    const social = Social.parse(event?.arguments?.social);

    if (social.socialData?.avatarUrl) {
      delete social.socialData?.avatarUrl;
    }

    if (!event.arguments.groupId) {
      throw new Error('Missing groupId!');
    }

    const group = await prisma.group.findUnique({
      where: {
        id: event?.arguments?.groupId,
      },
    });

    if (!group) {
      throw new Error(`Group not found! (groupId: ${event.arguments.groupId})`);
    }

    const existingSocial = group.socials.find(
      ({ type }) => type === social.type
    );

    if (existingSocial) {
      const updatedSocials = [
        ...group.socials.filter(
          ({ id: socialId }) => socialId !== existingSocial.id
        ),
        social,
      ];

      await prisma.group.update({
        where: {
          id: event.arguments.groupId,
        },
        data: {
          socials: {
            set: updatedSocials,
          },
        },
      });
    } else {
      await prisma.group.update({
        where: {
          id: event.arguments.groupId,
        },
        data: {
          socials: {
            push: [social],
          },
        },
      });
    }

    return social;
  } catch (err) {
    console.log('Failed to save social: ', err.message);
    callback(err, event);
  }
};
