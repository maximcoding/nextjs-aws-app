import crypto from 'crypto';
import { addDays } from 'date-fns';
import { HttpClient } from '@utils/http-client';
import { FacebookClientParams } from '../types';
import {
  CreateCampaignParams,
  CreateCampaignResponse,
  UpdateCampaignBudgetParams,
  UpdateCampaignBudgetResponse,
  CreateAudienceParams,
  CreateAudienceResponse,
  AddUsersToAudienceParams,
  AddUsersToAudienceResponse,
  CreateAdSetParams,
  CreateAdSetResponse,
  CreateCreativesParam,
  CreateCreativesResponse,
  CreateAdsParams,
  CreateAdsResponse,
  BatchResponse,
  CampaignStatus,
  AdSetStatus,
  PauseAdSetsParams,
  PauseCampaignParams,
  PauseCampaignResponse,
  RemoveAdsParams,
  RemoveAdResponse,
  DeactivateAdsParams,
  DeactivateAdsResponse,
  ExtendAdSetsParams,
} from './marketingTypes';

export default (
  params: FacebookClientParams,
  httpClient: HttpClient,
  checkParams: () => boolean
) => {
  /*
    note - data objects must be stringified before sending payload to Graph FB
    Seems like automatic Axios stringifying method of payload adds some unexpected characters
  */
  const config = {
    headers: {
      'Content-Type': 'application/json',
    },
  };

  const hashMethod = (value: string) =>
    crypto.createHash('sha256').update(value).digest('hex');

  const sanitizeField = (value: string) =>
    value.toLowerCase().replaceAll(/[[:punct:]]/g, '');

  const createCampaign = async ({
    name,
    dailyBudget,
    status,
  }: CreateCampaignParams) => {
    if (!name || !dailyBudget || !checkParams()) {
      throw new Error(
        'Missing parameters for createCampaign method of FacebookClient'
      );
    }

    // static for now? besides name of course
    const data = {
      name,
      objective: 'OUTCOME_AWARENESS',
      status,
      special_ad_categories: [],
      access_token: params.marketingApiToken,
      bid_strategy: 'LOWEST_COST_WITHOUT_CAP',
      pacing_type: ['standard'],
      daily_budget: dailyBudget,
    };

    return httpClient.post<CreateCampaignResponse>(
      `https://graph.facebook.com/${params.apiVersion}/act_${params.marketingApiId}/campaigns`,
      JSON.stringify(data),
      config
    );
  };

  const updateCampaignBudget = async ({
    campaignId,
    dailyBudget,
  }: UpdateCampaignBudgetParams): Promise<UpdateCampaignBudgetResponse> => {
    if (!campaignId || !dailyBudget || !checkParams()) {
      throw new Error(
        'Missing parameters for updateCampaignBudget method of FacebookClient'
      );
    }
    const data = {
      payload: {
        daily_budget: dailyBudget,
      },
      access_token: params.marketingApiToken,
    };

    await httpClient.post(
      `https://graph.facebook.com/${params.apiVersion}/${campaignId}`,
      JSON.stringify(data),
      config
    );

    return {
      success: true,
    };
  };

  const createAudience = ({ name }: CreateAudienceParams) => {
    if (!name || !checkParams()) {
      throw new Error(
        'Missing parameters for createCampaign method of FacebookClient'
      );
    }

    // static for now? besides name of course
    const data = {
      name,
      subtype: 'CUSTOM',
      description: name,
      customer_file_source: 'BOTH_USER_AND_PARTNER_PROVIDED',
      access_token: params.marketingApiToken,
    };

    return httpClient.post<CreateAudienceResponse>(
      `https://graph.facebook.com/${params.apiVersion}/act_${params.marketingApiId}/customaudiences`,
      JSON.stringify(data),
      config
    );
  };

  const addUsersToAudience = ({
    audienceId,
    users,
  }: AddUsersToAudienceParams) => {
    // max 10 k users
    // source https://developers.facebook.com/docs/marketing-api/reference/custom-audience/users/#Updating
    if (users.length <= 0) {
      throw new Error('No users to add!');
    }
    const data = {
      payload: {
        schema: ['EMAIL', 'PHONE', 'FN', 'LN'],
        data: users.map(({ email, phoneNumber, firstName, lastName }) => [
          email ? hashMethod(email) : '',
          phoneNumber ? hashMethod(phoneNumber) : '',
          firstName ? hashMethod(sanitizeField(firstName)) : '',
          lastName ? hashMethod(sanitizeField(lastName)) : '',
        ]),
      },
      access_token: params.marketingApiToken,
    };

    return httpClient.post<AddUsersToAudienceResponse>(
      `https://graph.facebook.com/${params.apiVersion}/${audienceId}/users`,
      JSON.stringify(data),
      config
    );
  };

  const createAdSet = ({
    name,
    campaignId,
    audienceId,
    campaignLengthInDays,
    countryISO,
    excludedAudienceIds,
    address,
    addressLatLng,
  }: CreateAdSetParams) => {
    // countries and custom_locations cannot coexist
    const getGeolocation = () => {
      if (addressLatLng) {
        return {
          custom_locations: [
            {
              latitude: addressLatLng.lat,
              longitude: addressLatLng.lng,
              distance_unit: 'kilometer',
              radius: 10,
            },
          ],
          location_types: ['recent', 'home'],
        };
      }

      if (address) {
        return {
          custom_locations: [
            {
              address_string: address,
              distance_unit: 'kilometer',
              radius: 10,
            },
          ],
          location_types: ['recent', 'home'],
        };
      }

      return {
        countries: [countryISO],
      };
    };

    const data = {
      name,
      campaign_id: campaignId,
      billing_event: 'IMPRESSIONS',
      end_time: addDays(Date.now(), campaignLengthInDays),
      // docs: https://developers.facebook.com/docs/marketing-api/audiences/reference/advanced-targeting
      targeting: {
        // obligatory field
        geo_locations: getGeolocation(),
        ...(audienceId ? { custom_audiences: [{ id: audienceId }] } : {}),
        ...(excludedAudienceIds?.length
          ? {
              excluded_custom_audiences: excludedAudienceIds.map((id) => ({
                id,
              })),
            }
          : {}),
      },
      optimization_goal: 'REACH',
      access_token: params.marketingApiToken,
      status: AdSetStatus.PAUSED,
    };

    return httpClient.post<CreateAdSetResponse>(
      `https://graph.facebook.com/${params.apiVersion}/act_${params.marketingApiId}/adsets`,
      JSON.stringify(data),
      config
    );
  };

  const createCreatives = async (
    createCreativesParam: CreateCreativesParam[]
  ) => {
    /*
      combination of adcreative endpoint and batch request
      src:
        https://developers.facebook.com/docs/marketing-api/creative/creative-placement-preview#creative
        https://developers.facebook.com/docs/marketing-api/asyncrequests/#boverview
    */
    const batch = createCreativesParam.map(({ pageId, postId, igUserId }) => ({
      method: 'POST',
      name: `create_creative_${postId}`,
      relative_url: `${params.apiVersion}/act_${params.marketingApiId}/adcreatives`,
      body: igUserId
        ? `object_id=${pageId}&source_instagram_media_id=${postId}&instagram_user_id=${igUserId}&name=Creative for post ${postId}&amp;`
        : `object_story_id=${pageId}_${postId}&name=Creative for post ${postId}&amp;`,
    }));

    const response = await httpClient.post<BatchResponse[]>(
      'https://graph.facebook.com/',
      JSON.stringify({
        access_token: params.marketingApiToken,
        batch,
      }),
      config
    );

    const results: CreateCreativesResponse = response.data.map(
      (batchResponse, index) => {
        const creativeResponse = {
          postId: createCreativesParam[index].postId,
          creativeId: null,
          error: null,
        };
        const result = JSON.parse(batchResponse.body);
        if (result.error) {
          creativeResponse.error = result.error;
        } else {
          creativeResponse.creativeId = result.id;
        }
        return creativeResponse;
      }
    );
    return {
      ...response,
      data: results,
    };
  };

  const createAds = async ({ creativeIds, adSetId }: CreateAdsParams) => {
    const batch = creativeIds.map((creativeId) => {
      const encodedCreative = encodeURIComponent(
        JSON.stringify({ creative_id: creativeId })
      );
      return {
        method: 'POST',
        name: `create_ad_${creativeId}`,
        relative_url: `${params.apiVersion}/act_${params.marketingApiId}/ads`,
        body: `name=Ad for creative ${creativeId}&adset_id=${adSetId}&creative=${encodedCreative}&status=PAUSED`,
      };
    });

    const response = await httpClient.post<BatchResponse[]>(
      'https://graph.facebook.com/',
      JSON.stringify({
        access_token: params.marketingApiToken,
        batch,
      }),
      config
    );

    const results: CreateAdsResponse = response.data.map(
      (batchResponse, index) => {
        const adResponse: {
          creativeId: string;
          adId: string | null;
          error: string | null;
        } = {
          creativeId: creativeIds[index],
          adId: null,
          error: null,
        };
        const result = JSON.parse(batchResponse.body);
        if (result.error) {
          adResponse.error = result.error;
        } else {
          adResponse.adId = result.id;
        }
        return adResponse;
      }
    );
    return {
      ...response,
      data: results,
    };
  };

  const removeAds = async ({ adsIds }: RemoveAdsParams) => {
    const batch = adsIds.map((adId) => {
      return {
        method: 'DELETE',
        name: `remove_ad_${adId}`,
        relative_url: `${params.apiVersion}/act_${params.marketingApiId}/${adId}`,
      };
    });

    const response = await httpClient.post<BatchResponse[]>(
      'https://graph.facebook.com/',
      JSON.stringify({
        access_token: params.marketingApiToken,
        batch,
      }),
      config
    );

    const results: RemoveAdResponse[] = response.data.map(
      (batchResponse, index) => {
        const adResponse: {
          adId: string;
          error: string | null;
        } = {
          adId: adsIds[index],
          error: null,
        };
        const result = JSON.parse(batchResponse.body);
        if (result.error) {
          adResponse.error = result.error;
        }
        return adResponse;
      }
    );
    return {
      ...response,
      data: results,
    };
  };

  const deactivateAds = async ({ adsIds }: DeactivateAdsParams) => {
    const batch = adsIds.map((adId) => {
      return {
        method: 'POST',
        name: `deactivate_ad_${adId}`,
        relative_url: `${params.apiVersion}/act_${params.marketingApiId}/${adId}`,
        body: 'status=PAUSED',
      };
    });

    const response = await httpClient.post<BatchResponse[]>(
      'https://graph.facebook.com/',
      JSON.stringify({
        access_token: params.marketingApiToken,
        batch,
      }),
      config
    );

    const results: DeactivateAdsResponse[] = response.data.map(
      (batchResponse, index) => {
        const adResponse: {
          adId: string;
          error: string | null;
        } = {
          adId: adsIds[index],
          error: null,
        };
        const result = JSON.parse(batchResponse.body);
        if (result.error) {
          adResponse.error = result.error;
        }
        return adResponse;
      }
    );
    return {
      ...response,
      data: results,
    };
  };

  const extendAdSets = async ({
    adSetIds,
    campaignLengthInDays,
  }: ExtendAdSetsParams) => {
    const batch = adSetIds.map((adSetId) => {
      const encodedPayload = `end_time=${addDays(
        Date.now(),
        campaignLengthInDays
      ).toISOString()}`;

      return {
        method: 'POST',
        name: `activate_ad_set_${adSetId}`,
        relative_url: `${params.apiVersion}/${adSetId}`,
        body: encodedPayload,
      };
    });

    const response = await httpClient.post<BatchResponse[]>(
      'https://graph.facebook.com/',
      JSON.stringify({
        access_token: params.marketingApiToken,
        batch,
      }),
      config
    );

    return response.data;
  };

  const pauseCampaign = async ({ campaignId }: PauseCampaignParams) => {
    const data = {
      payload: {
        status: CampaignStatus.PAUSED,
      },
      access_token: params.marketingApiToken,
    };

    return httpClient.post<PauseCampaignResponse>(
      `https://graph.facebook.com/${params.apiVersion}/${campaignId}`,
      JSON.stringify(data),
      config
    );
  };

  const pauseAdSets = async ({ adSetIds }: PauseAdSetsParams) => {
    const batch = adSetIds.map((adSetId) => {
      const encodedPayload = encodeURIComponent(
        JSON.stringify({ status: AdSetStatus.PAUSED })
      );
      return {
        method: 'POST',
        name: `activate_ad_set_${adSetId}`,
        relative_url: `${params.apiVersion}/${adSetId}`,
        body: `payload=${encodedPayload}`,
      };
    });

    const response = await httpClient.post<BatchResponse[]>(
      'https://graph.facebook.com/',
      JSON.stringify({
        access_token: params.marketingApiToken,
        batch,
      }),
      config
    );

    return response.data;
  };

  return {
    createCampaign,
    updateCampaignBudget,
    createAudience,
    addUsersToAudience,
    createAdSet,
    createCreatives,
    createAds,
    removeAds,
    pauseCampaign,
    pauseAdSets,
    deactivateAds,
    extendAdSets,
  };
};
