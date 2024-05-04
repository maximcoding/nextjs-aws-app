import { Context, Callback } from 'aws-lambda';
import _concat from 'lodash/concat';
import facebookClientFactory, {
  FacebookErrorBaseObject,
} from '@utils/facebook-client';
import uniqBy from 'lodash/uniqBy';
import { Ad, AdSet, AdWithAdSet, Campaign, UpdateAds } from '../../validators';
import { SocialContent } from '../../../social/validators';
import { getErrorCodeFromFacebook } from '@utils/errors';

const appId = process.env.FACEBOOK_APP_ID;
const appSecret = process.env.FACEBOOK_APP_SECRET;
const apiVersion = process.env.FACEBOOK_API_VERSION;
const marketingApiToken = process.env.FACEBOOK_MARKETING_TOKEN;
const marketingApiId = process.env.FACEBOOK_MARKETING_ID;
const businessManagerId = process.env.FACEBOOK_BUSINESS_MANAGER_ID;
const adminSystemUserToken = process.env.FACEBOOK_ADMIN_SYSTEM_USER_TOKEN;
const adminSystemUserId = process.env.FACEBOOK_ADMIN_SYSTEM_USER_ID;

const facebookClient = facebookClientFactory({
  appId,
  appSecret,
  apiVersion,
  marketingApiToken,
  marketingApiId,
  businessManagerId,
  adminSystemUserToken,
  adminSystemUserId,
});

type CreateCreativeResult = {
  creativeId: string;
  postId: string;
  contentId: string;
};

const createCreatives = async ({
  posts,
}: {
  posts: SocialContent[];
}): Promise<CreateCreativeResult[]> => {
  const creatives = await facebookClient.createCreatives(
    uniqBy(
      posts.map(({ remoteId, socialData }) => ({
        postId: remoteId,
        pageId: socialData?.pageId,
        igUserId: socialData?.igUserId,
      })),
      'postId'
    )
  );

  const errorResponse = creatives.data.find((item) => item.error);
  if (errorResponse?.error) {
    const fbCode = (errorResponse.error as FacebookErrorBaseObject).code;
    const errorCode = getErrorCodeFromFacebook(fbCode);

    console.log(
      'Error during creating creatives: ',
      { errorCode },
      JSON.stringify(creatives.data)
    );
    // throw new Error(errorCode);
  }
  console.log('Creatives: ', JSON.stringify(creatives.data));

  return creatives.data
    .filter((item) => !item.error)
    .map((response) => {
      const relatedContent = posts.find(
        ({ remoteId }) => remoteId === response.postId
      );
      if (!response.postId || !response.creativeId || !relatedContent) {
        return null;
      }
      return {
        creativeId: response.creativeId,
        postId: response.postId,
        contentId: relatedContent?.id,
      };
    })
    .filter((result) => !!result) as CreateCreativeResult[];
};

const createAds = async ({
  adSet,
  creatives,
}: {
  adSet: AdSet;
  creatives: CreateCreativeResult[];
}): Promise<AdWithAdSet[] | null> => {
  const response = await facebookClient.createAds({
    adSetId: adSet.remoteId || '',
    creativeIds: creatives.map((creative) => creative.creativeId),
  });

  const errorResponse = response.data.find((item) => item.error);
  if (errorResponse) {
    const fbCode = (errorResponse.error as FacebookErrorBaseObject).code;
    const errorCode = getErrorCodeFromFacebook(fbCode);

    console.log(
      'Error during creating ad: ',
      { errorCode },
      JSON.stringify(response.data)
    );
    // throw new Error(errorCode);
  }

  console.log('createAds response: ', JSON.stringify(response.data));
  return response.data
    .filter((adResponse) => adResponse.adId)
    .map((adResponse) => ({
      remoteId: adResponse.adId || '',
      socialData: {
        creativeId: adResponse.creativeId,
      },
      adSetId: adSet.id,
      contentId:
        creatives.find(({ creativeId }) => creativeId === adResponse.creativeId)
          ?.contentId || '',
    }));
};

export const getCampaignContentDiff = (
  newContent: SocialContent[],
  oldContent: AdWithAdSet[]
): { toRemove: AdWithAdSet[]; toAdd: SocialContent[] } => {
  const toAdd = newContent.filter(
    (content) => !oldContent.find(({ contentId }) => contentId === content.id)
  );
  const toRemove = oldContent.filter(
    ({ contentId }) => !newContent.find(({ id }) => id === contentId)
  );

  return {
    toAdd,
    toRemove,
  };
};

const removeCampaignContent = async (adsToRemove: Ad[]) => {
  const adsIds = adsToRemove.map(({ remoteId }) => remoteId);
  // We decided that we want to change status of ad to keep its statistics
  const result = await facebookClient.deactivateAds({ adsIds });

  const errorResponse = result.data.find((item) => !!item.error);
  if (!errorResponse) {
    return console.log('Remove ads response: ', JSON.stringify(result.data));
  }
  if (errorResponse?.error) {
    const fbCode = (errorResponse.error as FacebookErrorBaseObject).code;
    const errorCode = getErrorCodeFromFacebook(fbCode);

    console.log(
      'Error during removing campaign content: ',
      { errorCode },
      JSON.stringify(result.data)
    );
    // uncommnect when they stop changing campaign from ads manager
    // throw new Error(errorCode);
  }
};

const addNewContent = async (
  content: SocialContent[],
  adSets: AdSet[]
): Promise<AdWithAdSet[]> => {
  const creatives = await createCreatives({ posts: content });
  const adsPerAdSet = await Promise.all(
    adSets.map((adSet) => createAds({ adSet, creatives }))
  );

  const mappedAds = adsPerAdSet.filter((result): result is AdWithAdSet[] =>
    Boolean(result)
  );

  return _concat(...mappedAds);
};

export type EditCampaignContentEvent = {
  arguments: {
    campaign: Campaign;
    socialContent: SocialContent[];
  };
};

export const handler = async (
  event: EditCampaignContentEvent,
  context: Context,
  callback: Callback
): Promise<UpdateAds | void> => {
  console.log(event, context);

  try {
    const campaign = Campaign.parse(event?.arguments?.campaign);

    const socialContent = SocialContent.array().parse(
      event?.arguments?.socialContent
    );

    const pageId = socialContent[0]?.socialData?.pageId;

    if (!pageId) {
      throw new Error('Facebook page id not found!');
    }

    if (!campaign.adSets || campaign.adSets.length <= 0) {
      throw new Error('Missing new content!');
    }

    const oldContent = _concat(
      ...(campaign.adSets || []).map((adSet) =>
        (adSet.content || []).map((ad) => ({ ...ad, adSetId: adSet.id } || []))
      )
    );

    const diff = getCampaignContentDiff(socialContent, oldContent);
    console.log(diff);

    await removeCampaignContent(diff.toRemove);

    const newContent = await addNewContent(diff.toAdd, campaign.adSets || []);

    return {
      toAdd: newContent,
      toRemove: diff.toRemove,
    };
  } catch (err) {
    console.log('Failed to create campaign in facebook: ', err.message);
    if (err.response) {
      console.log('Error response: ', err.response);
    }
    callback(err, event);
    return;
  }
};
