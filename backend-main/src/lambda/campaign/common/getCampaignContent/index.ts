import { getClient } from '@utils/prisma';
import { Callback, Context } from 'aws-lambda';
import _uniqBy from 'lodash/uniqBy';
import { fromDBContentToSocialContent } from '../../../social/mappers';
import { SocialContent } from '../../../social/validators';

interface GetCampaignContentEvent {
  arguments: {
    campaignId: string;
  };
}

export const handler = async (
  event: GetCampaignContentEvent,
  context: Context,
  callback: Callback
): Promise<SocialContent[] | void> => {
  console.log(event, context);

  try {
    const prisma = await getClient();

    const ads = await prisma.ad.findMany({
      where: {
        adSet: {
          campaignId: event.arguments.campaignId,
        },
      },
      select: {
        content: true,
      },
    });
    return _uniqBy(
      ads.map(({ content }) => fromDBContentToSocialContent(content)),
      'id'
    );
  } catch (error) {
    console.log('Failed to get campaign commitment options: ', error.message);
    callback(error, null);
  }
};
