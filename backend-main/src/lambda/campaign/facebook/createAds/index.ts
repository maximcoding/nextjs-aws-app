import { Context, Callback } from 'aws-lambda';
import facebookClientFactory from '@utils/facebook-client';
import { SocialType, AdSetType, AudienceIntegrationType } from '@prisma/client';
import _uniqBy from 'lodash/uniqBy';
import { Ad, CreateAdSet } from '../../validators';
import { StoreAudience, SharedAudience } from '../../../audience/validators';
import { SocialContent } from '../../../social/validators';
import { StoreLocation } from '../../../store/validators';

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

const AcceptedSocialTypes = [SocialType.facebook, SocialType.instagram];

type CreateAdSetResult = {
  adSetRemoteId: string;
  audienceId: string;
  audienceRemoteId: string;
  adSetType: AdSetType;
};

const createAdSet = async ({
  audienceId,
  audienceRemoteId,
  excludedAudienceIds,
  storeId,
  remoteCampaignId,
  adSetType,
  address,
  addressLatLng,
}: {
  audienceId: string;
  audienceRemoteId: string;
  excludedAudienceIds?: string[];
  storeId: string;
  remoteCampaignId: string;
  adSetType: AdSetType;
  address: string;
  addressLatLng?: {
    lat: number;
    lng: number;
  };
}): Promise<CreateAdSetResult | null> => {
  try {
    const response = await facebookClient.createAdSet({
      name: `Ad set for store ${storeId} and ${adSetType} customers`,
      campaignId: remoteCampaignId,
      campaignLengthInDays: 30,
      countryISO: 'US', // this is a default fallback. It will only happen when we don't have a store audience, which should not happen
      audienceId: audienceRemoteId,
      excludedAudienceIds,
      address: address.length > 0 ? address : null,
      addressLatLng,
    });
    return {
      audienceId,
      adSetRemoteId: response.data.id,
      audienceRemoteId: audienceRemoteId,
      adSetType,
    };
  } catch (error) {
    console.log(`Failed to create "${adSetType}" adSet`);
    console.log(JSON.stringify({ error }));
    return null;
  }
};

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
    _uniqBy(
      posts.map(({ remoteId, socialData }) => ({
        postId: remoteId,
        pageId: socialData?.pageId,
        igUserId: socialData?.igUserId,
      })),
      'postId'
    )
  );
  console.log(creatives);
  console.log(JSON.stringify(creatives.data));

  return creatives.data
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

type CreateAdsResult = {
  ads: Ad[];
  adSet: CreateAdSetResult;
};

const createAds = async ({
  adSet,
  creatives,
}: {
  adSet: CreateAdSetResult;
  creatives: CreateCreativeResult[];
}): Promise<CreateAdsResult | null> => {
  try {
    const response = await facebookClient.createAds({
      adSetId: adSet.adSetRemoteId || '',
      creativeIds: creatives.map((creative) => creative.creativeId),
    });
    console.log('createAds response: ', JSON.stringify(response.data));
    return {
      ads: response.data
        .filter((adResponse) => adResponse.adId)
        .map((adResponse) => ({
          remoteId: adResponse.adId || '',
          socialData: {
            creativeId: adResponse.creativeId,
          },
          contentId:
            creatives.find(
              ({ creativeId }) => creativeId === adResponse.creativeId
            )?.contentId || '',
        })),
      adSet,
    };
  } catch (error) {
    console.log('Failed to create Ads for ad set ', adSet.adSetRemoteId);
    console.log(error);
    return null;
  }
};

export type CreateAdsEvent = {
  arguments: {
    campaignRemoteId: string;
    storeAudience: StoreAudience;
    sharedAudience: SharedAudience;
    content: SocialContent[];
    storeId: string;
    address: StoreLocation;
    addressLatLng?: {
      lat: number;
      lng: number;
    };
  };
};

export const handler = async (
  event: CreateAdsEvent,
  context: Context,
  callback: Callback
): Promise<CreateAdSet[] | undefined> => {
  console.log(JSON.stringify({ event, context }));

  try {
    const storeAudience = StoreAudience.parse(event?.arguments?.storeAudience);
    const sharedAudience = SharedAudience.parse(
      event?.arguments?.sharedAudience
    );
    const address = StoreLocation.parse(event?.arguments?.address);

    const content = event?.arguments?.content.map((socialContent) =>
      SocialContent.parse(socialContent)
    );

    if (!content) {
      throw new Error('Missing campaign content!');
    }

    const pageId = content.find(({ socialData }) => !!socialData?.pageId)
      ?.socialData?.pageId;

    if (!pageId) {
      throw new Error('Facebook page id not found!');
    }

    const storeId = event?.arguments?.storeId;

    if (!storeId) {
      throw new Error('Missing store id');
    }

    const remoteCampaignId = event?.arguments?.campaignRemoteId;

    const sharedAudienceRemoteId = sharedAudience.integrations.find(
      ({ type }) => type === AudienceIntegrationType.facebook
    )?.remoteId;

    const storeAudienceRemoteId = storeAudience.integrations.find(
      ({ type }) => type === AudienceIntegrationType.facebook
    )?.remoteId;

    if (!sharedAudienceRemoteId) {
      throw new Error('Missing shared audience');
    }

    if (!storeAudienceRemoteId) {
      throw new Error('Missing store audience');
    }

    const storeAddress = [
      address.addressLine,
      address.city,
      address.country,
      address.state,
    ]
      .filter((property): property is string => Boolean(property))
      .join(', ');

    // create adset for every audience
    const adSets = await Promise.all([
      createAdSet({
        audienceId: sharedAudience.id,
        audienceRemoteId: sharedAudienceRemoteId,
        excludedAudienceIds: [storeAudienceRemoteId],
        adSetType: AdSetType.new,
        storeId,
        remoteCampaignId,
        address: storeAddress,
        addressLatLng: event.arguments.addressLatLng,
      }),
      createAdSet({
        audienceId: storeAudience.id,
        audienceRemoteId: storeAudienceRemoteId,
        adSetType: AdSetType.returning,
        storeId: storeId,
        remoteCampaignId,
        address: storeAddress,
        addressLatLng: event.arguments.addressLatLng,
      }),
    ]);

    console.log('Ad Sets created');

    // prepare creatives that will be used as ads
    const facebookAndInstagramPosts = content.filter(({ socialType }) =>
      AcceptedSocialTypes.includes(socialType)
    );

    const creatives = await createCreatives({
      posts: facebookAndInstagramPosts,
    });

    console.log('Creatives created');

    console.log(JSON.stringify({ creatives }));

    // create ads for all adsets from creatives
    const createdAds = await Promise.all(
      adSets
        .filter((result): result is CreateAdSetResult => Boolean(result))
        .map((adSet) => createAds({ adSet, creatives }))
    );

    console.log('created Ads:', JSON.stringify(createdAds));

    return createdAds
      .filter((adsWithAdSet): adsWithAdSet is CreateAdsResult =>
        Boolean(adsWithAdSet)
      )
      .map((adsWithAdSet): CreateAdSet => {
        return {
          remoteId: adsWithAdSet.adSet.adSetRemoteId,
          adSetType: adsWithAdSet.adSet.adSetType,
          content: adsWithAdSet.ads || [],
          sharedAudiences:
            adsWithAdSet.adSet.adSetType === AdSetType.new
              ? [adsWithAdSet.adSet.audienceId]
              : [],
          storeAudiences:
            adsWithAdSet.adSet.adSetType === AdSetType.returning
              ? [adsWithAdSet.adSet.audienceId]
              : [],
        };
      });
  } catch (err) {
    console.log('Failed to create campaign in facebook: ', err.message);
    if (err.response) {
      console.log('Error response: ', JSON.stringify(err.response));
    }
    callback(err, event);
    return;
  }
};
