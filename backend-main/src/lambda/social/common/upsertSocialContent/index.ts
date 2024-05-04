import { Context, Callback } from 'aws-lambda';
import { isEqual } from 'date-fns';
import { getClient, PrismaClient, Content as DBContent } from '@utils/prisma';
import { SaveSocialContent, SocialContent } from '../../validators';
import { SocialType as DBSocialType } from '@prisma/client';

type StoredSocialContent = SocialContent & { id: string };

type GetSocialContentOperationsProps = {
  socialContent: SocialContent[];
  storedSocialContent: DBContent[];
};

type GetSocialContentOperations = {
  toAdd: SocialContent[];
  toUpdate: StoredSocialContent[];
  toSkip: StoredSocialContent[];
};

const getSocialContentOperations = ({
  socialContent,
  storedSocialContent,
}: GetSocialContentOperationsProps): GetSocialContentOperations => {
  const storedContentRemoteIds = storedSocialContent.map(
    (content) => content.remoteId
  );

  return socialContent.reduce(
    (acc, content) => {
      const isContentAlreadyStored = storedContentRemoteIds.includes(
        content.remoteId
      );

      if (!isContentAlreadyStored) {
        return {
          ...acc,
          toAdd: [...acc.toAdd, content],
        };
      }

      const storedContent = storedSocialContent.find(
        (storedContent) => storedContent.remoteId === content.remoteId
      );

      if (!storedContent) {
        throw new Error(
          `Stored content for remote ID: ${content.remoteId} not found`
        );
      }

      const isImageUpdated =
        Boolean(storedContent.image) &&
        Boolean(content.image) &&
        storedContent.image !== content.image;

      const isContentUpdated =
        !isEqual(storedContent.updateTime, content.updateTime) ||
        isImageUpdated;

      if (!isContentUpdated) {
        return {
          ...acc,
          toSkip: [
            ...acc.toSkip,
            { id: storedContent.id, ...content } as StoredSocialContent,
          ],
        };
      }

      return {
        ...acc,
        toUpdate: [
          ...acc.toUpdate,
          { id: storedContent.id, ...content } as StoredSocialContent,
        ],
      };
    },
    { toAdd: [], toUpdate: [], toSkip: [] } as GetSocialContentOperations
  );
};

export const handler = async (
  event: {
    arguments: SaveSocialContent;
  },
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<{ added: number; updated: number; skipped: number } | void> => {
  console.log(JSON.stringify({ event, context }));

  try {
    const { groupId, socialContent } = SaveSocialContent.parse(event.arguments);

    const prisma = await getClient(prismaClient);

    const storedSocialContent = await prisma.content.findMany({
      where: {
        groupId,
      },
    });

    const socialContentOperations = getSocialContentOperations({
      socialContent,
      storedSocialContent,
    });

    if (socialContentOperations.toAdd.length) {
      await prisma.content.createMany({
        data: socialContentOperations.toAdd.map((content) => ({
          remoteId: content.remoteId,
          image: content.image,
          video: content.video,
          message: content.message,
          link: content.link,
          socialType: content.socialType as DBSocialType,
          socialData: content.socialData,
          createTime: content.createTime,
          updateTime: content.updateTime,
          groupId,
        })),
      });
    }

    await Promise.all(
      socialContentOperations.toUpdate.map((content) =>
        prisma.content.update({
          where: {
            id: content.id,
          },
          data: {
            image: content.image,
            video: content.video,
            message: content.message,
            link: content.link,
            updateTime: content.updateTime,
          },
        })
      )
    );

    const results = {
      added: socialContentOperations.toAdd.length,
      updated: socialContentOperations.toUpdate.length,
      skipped: socialContentOperations.toSkip.length,
    };

    console.log(JSON.stringify(results));

    return results;
  } catch (error) {
    console.error('Failed to save social content: ', error.message);
    callback(error, null);
  }
};
