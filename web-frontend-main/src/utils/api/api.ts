import { API } from 'aws-amplify';

import ApiError from '@/src/types/apiError';
import {
  AddFacebookTokenResponse,
  AddInstagramTokenResponse,
  AddStoreParams,
  AddStoreResponse,
  Api,
  CampaignContentResponse,
  ContentResponse,
  CreateCampaignParams,
  CreateCampaignResponse,
  DeleteStoreResult,
  GetBudgetOptionsResponse,
  GetCampaignCommitmentOptionsResult,
  GetCampaignsResponse,
  GetCsrpCodeResponse,
  GetGroupStatisticsResult,
  GetPaymentMethodsResponse,
  GetPosConfigResult,
  GetSocialPagesResult,
  GetStoreLocationResponse,
  GetStoresResponse,
  GetUserResponse,
  GraphQLError,
  Group,
  GroupId,
  SetSocialPageResult,
  SetUpPaymentMethodResponse,
  SquareStoresLocationsResponse,
  UpdateCampaignBudgetResult,
  UpdateCampaignContentResult,
  UpdateStoreLocationIdResponse,
  UpdateUserResponse,
} from '../../types/api';

const AUTH_MODE = 'AMAZON_COGNITO_USER_POOLS';

const api: Api = {
  // USER
  getUser: async () => {
    try {
      const { data } = (await API.graphql({
        query: `
          query GetProfile {
            getProfile{
              id
              cognitoId
              firstName
              lastName
              email
              phoneNumber
              termsAccepted
              stripeId
              groups {
                id
                businessName
                avatarUrl
                socials {
                  id
                  type
                  socialData {
                    pageId
                    pageName
                  }
                }
              }
            }
          }
        `,
        authMode: AUTH_MODE,
      })) as GetUserResponse;

      return data.getProfile;
    } catch (error) {
      // TODO: Handle error
      return null;
    }
  },
  updateUser: async (params) => {
    try {
      const { data } = (await API.graphql({
        query: `
          mutation UpdateProfile($update: UpdateUser!) {
            updateProfile(updateUser: $update) {
              id
              cognitoId
              firstName
              lastName
              email
              phoneNumber
              dialingCode
              termsAccepted
            }
          }
        `,
        variables: {
          update: params,
        },
        authMode: AUTH_MODE,
      })) as UpdateUserResponse;

      return data.updateProfile;
    } catch (error) {
      const typedError = error as GraphQLError;

      throw new Error(
        `Updating user failed with error(s): ${typedError.errors
          .map(({ message }) => message)
          .join()}`
      );
    }
  },

  // SOCIAL Data To (Group = Business)
  addFacebookToken: async ({ accessToken, userId, groupId }): Promise<Group | void> => {
    try {
      const result = (await API.graphql({
        query: `
        mutation AddFacebookToken($accessToken: String!, $userId: ID!, $groupId: ID) {
          addFacebookToken(accessToken: $accessToken, userId: $userId, groupId: $groupId){
            id
            businessName
            socials {
              id
              type
              socialData {
                pageId
                pageName
              }
            }
          }
        }
      `,
        variables: {
          accessToken,
          userId,
          groupId: groupId || null,
        },
        authMode: AUTH_MODE,
      })) as AddFacebookTokenResponse;

      return result.data.addFacebookToken;
    } catch (error) {
      throw new ApiError('Add Facebook token failed', error);
    }
  },
  addInstagramToken: async ({ accessToken, userId, groupId }) => {
    try {
      const result = (await API.graphql({
        query: `
        mutation AddInstagramToken($accessToken: String!, $userId: ID!, $groupId: ID) {
          addInstagramToken(accessToken: $accessToken, userId: $userId, groupId: $groupId){
            id
            businessName
            socials {
              id
              type
              socialData {
                pageId
                pageName
              }
            }
          }
        }
      `,
        variables: {
          accessToken,
          userId,
          groupId: groupId || null,
        },
        authMode: AUTH_MODE,
      })) as AddInstagramTokenResponse;

      return result.data.addInstagramToken;
    } catch (error) {
      throw new ApiError('Add Instagram token failed', error);
    }
  },
  getSocialContent: async (
    groupId,
    { fbNextUrl, igNextUrl }
  ): Promise<ContentResponse['data']['getSocialContent'] | undefined> => {
    try {
      const result = (await API.graphql({
        query: `
          query GetSocialContent($groupId: ID!, $fbNextUrl: String, $igNextUrl: String) {
            getSocialContent(groupId: $groupId, fbNextUrl: $fbNextUrl, igNextUrl: $igNextUrl){
              content {
                id
                remoteId
                message
                link
                image
                video
                createTime
                updateTime
                socialType
              }
              fbNextUrl
              igNextUrl
            }
          }
        `,
        variables: {
          groupId,
          fbNextUrl,
          igNextUrl,
        },
        authMode: AUTH_MODE,
      })) as ContentResponse;
      return result.data.getSocialContent;
    } catch (error) {
      throw new ApiError('GetSocialContent failed', error);
    }
  },
  setSocialPage: async (groupId: string, socialId: string, pageId: string) => {
    try {
      const result = (await API.graphql({
        query: `
          mutation SetSocialPage($groupId: ID!, $socialId: ID!, $pageId: ID!) {
            setSocialPage(groupId: $groupId, socialId: $socialId, pageId: $pageId) {
              id
              socials {
                id
                type
                socialData {
                  pageId
                  pageName
                }
              }
            }
          }
        `,
        variables: {
          socialId,
          pageId,
          groupId,
        },
        authMode: AUTH_MODE,
      })) as SetSocialPageResult;

      return result.data.setSocialPage;
    } catch (error) {
      throw new ApiError('Add Social Page failed', error);
    }
  },
  getSocialPages: async (groupId: string, socialId: string) => {
    try {
      const result = (await API.graphql({
        query: `
          query GetSocialPages($groupId: ID!, $socialId: ID!) {
            getSocialPages(groupId: $groupId, socialId: $socialId) {
              pageId
              pageName
              address {
                city
                country
                state
                street
              }
            }
          }
        `,
        variables: {
          socialId,
          groupId,
        },
        authMode: AUTH_MODE,
      })) as GetSocialPagesResult;

      return result.data.getSocialPages;
    } catch (error) {
      const typedError = error as GraphQLError;
      throw new Error(` ${typedError.errors.map(({ message }) => message).join()}`);
    }
  },

  // STORES
  addStore: async (params: AddStoreParams) => {
    try {
      const result = (await API.graphql({
        query: `
          mutation ManualAddStore($storeData: AddStore!) {
            manualAddStore(storeData: $storeData){
              id
              name
              address {
                addressLine
                city
                state
                postalCode
                country
                timeZone
              }
              pos {
                isManuallyConnected
                type
              }
            }
          }
        `,
        variables: {
          storeData: params,
        },
        authMode: AUTH_MODE,
      })) as AddStoreResponse;

      return result.data.manualAddStore;
    } catch (error) {
      const typedError = error as GraphQLError;

      throw new Error(
        `Manual adding store failed with error(s): ${typedError.errors
          .map(({ message }) => message)
          .join()}`
      );
    }
  },
  getStores: async (groupId) => {
    try {
      const result = (await API.graphql({
        query: `
          query GetStores($groupId: ID!) {
            getStores(groupId: $groupId){
              id
              name
              address {
                addressLine
                city
                state
                postalCode
                country
                timeZone
              }
              avatar
              pos {
                type
                isManuallyConnected
              }
            }
          }
        `,
        variables: {
          groupId,
        },
        authMode: AUTH_MODE,
      })) as GetStoresResponse;

      return result.data.getStores;
    } catch (error) {
      const typedError = error as GraphQLError;
      throw new Error(` ${typedError.errors.map(({ message }) => message).join()}`);
    }
  },
  deleteStore: async (storeId: any) => {
    try {
      const result = (await API.graphql({
        query: `
          mutation DeleteStore($storeId: ID!) {
            deleteStore(storeId: $storeId) {
              deleted
            }
          }
        `,
        variables: {
          storeId,
        },
        authMode: AUTH_MODE,
      })) as DeleteStoreResult;

      return result.data.deleteStore.deleted;
    } catch (error) {
      throw new ApiError('Delete store failed', error);
    }
  },

  // STORE LOCATION
  updateStoreLocationId: async (storeId, locationId) => {
    try {
      const result = (await API.graphql({
        query: `
        mutation UpdateStoreLocationId($storeId: ID!, $locationId: ID!) {
          updateStoreLocationId(storeId: $storeId, locationId: $locationId){
            id
            name
            address {
              addressLine
              city
              state
              postalCode
              country
              timeZone
            }
            pos {
              isManuallyConnected
              type
            }
          }
        }
      `,
        variables: {
          storeId,
          locationId,
        },
        authMode: AUTH_MODE,
      })) as UpdateStoreLocationIdResponse;
      return result.data.updateStoreLocationId;
    } catch (error) {
      throw new ApiError('updateStoreLocationId', error);
    }
  },
  getSquareStoresLocations: async (storeId) => {
    try {
      const result = (await API.graphql({
        query: `
          query GetSquareStoresLocations($storeId: ID!) {
            getSquareStoresLocations(storeId: $storeId){
              id
              name
              businessName
              phoneNumber
              address {
                address
                locality
                sublocality
                administrativeDistrict
                postalCode
                country
              }
            }
          }
        `,
        variables: {
          storeId,
        },
        authMode: AUTH_MODE,
      })) as SquareStoresLocationsResponse;

      return result.data.getSquareStoresLocations;
    } catch (error) {
      throw new ApiError('getSquareStoresLocations', error);
    }
  },
  getStoreLocation: async (storeId) => {
    try {
      const { data } = (await API.graphql({
        query: `
          query GetStoreLocation($storeId: ID!) {
            getStoreLocation(storeId: $storeId){
              state
            }
          }
        `,
        variables: {
          storeId,
        },
        authMode: AUTH_MODE,
      })) as GetStoreLocationResponse;

      return data.getStoreLocation;
    } catch (error) {
      const typedError = error as GraphQLError;
      throw new Error(` ${typedError.errors.map(({ message }) => message).join()}`);
    }
  },

  // PAYMENTS
  setUpPaymentMethod: async () => {
    try {
      const result = (await API.graphql({
        query: `
           mutation SetupStripeIntent {
            setupStripeIntent {
              ephemeralKey
              setupIntentKey
              customerId
            }
          }
        `,
        authMode: AUTH_MODE,
      })) as SetUpPaymentMethodResponse;

      return result.data.setupStripeIntent;
    } catch (error) {
      const typedError = error as GraphQLError;
      throw new Error(` ${typedError.errors.map(({ message }) => message).join()}`);
    }
  },
  getPaymentMethods: async (stripeId) => {
    try {
      const result = (await API.graphql({
        query: `
          query GetPaymentMethods($stripeId: ID!) {
            getPaymentMethods(stripeId: $stripeId){
              id
              last4
              brand
            }
          }
        `,
        variables: {
          stripeId,
        },
        authMode: AUTH_MODE,
      })) as GetPaymentMethodsResponse;

      return result.data.getPaymentMethods;
    } catch (error) {
      const typedError = error as GraphQLError;
      throw new Error(` ${typedError.errors.map(({ message }) => message).join()}`);
    }
  },
  getBudgetOptions: async () => {
    try {
      const result = (await API.graphql({
        query: `
          query GetBudgetOptions {
            getBudgetOptions{
              serviceFee
              pricingOptions {
                id
                value
              }
            }
          }
        `,
        authMode: AUTH_MODE,
      })) as GetBudgetOptionsResponse;

      return result.data.getBudgetOptions;
    } catch (error) {
      const typedError = error as GraphQLError;
      throw new Error(` ${typedError.errors.map(({ message }) => message).join()}`);
    }
  },

  // STATISTICS
  getGroupStatistics: async (groupId: string) => {
    try {
      const result = (await API.graphql({
        query: `
          query GetGroupStatistics($groupId: ID!) {
            getGroupStatistics(groupId: $groupId) {
              campaignId
              storeId
              adSetsStatistics {
                adSetId
                summaries {
                  rangeType
                  previousScope {
                    adViews
                    reactions
                    reach
                  }
                  currentScope {
                    adViews
                    reactions
                    reach
                  }
                }
                adSetType
                statistics {
                  conversion
                  createdForDay
                  customerBase
                  revenue
                  social {
                    adViews
                    budgetSpent
                    platform
                    platforms {
                      amount
                      name
                    }
                    reach
                    reactions
                    ages {
                      amount
                      name
                    }
                    genders {
                      amount
                      name
                    }
                  }
                }
              }
            }
          }
        `,
        variables: {
          groupId,
        },
        authMode: AUTH_MODE,
      })) as GetGroupStatisticsResult;
      return result.data.getGroupStatistics;
    } catch (err) {
      const typedError = err as GraphQLError;
      throw new Error(` ${typedError.errors.map(({ message }) => message).join()}`);
    }
  },

  // CAMPAIGNS
  createCampaign: async (params: CreateCampaignParams) => {
    try {
      const { data } = (await API.graphql({
        query: `
          mutation CreateCampaign($campaignName: String!, $storeId: ID!, $groupId: ID!, $contentRemoteIds: [String]!, $paymentMethodId: String!, $priceId: String!, $adViewsCommitment: String, $customersCommitment: String) {
            createCampaign(campaignName: $campaignName, storeId: $storeId, groupId: $groupId contentRemoteIds: $contentRemoteIds, paymentMethodId: $paymentMethodId, priceId: $priceId, adViewsCommitment: $adViewsCommitment, customersCommitment: $customersCommitment){
              campaign {
                id
                name
                budget
                status
                storeId
              }
              subscription {
                subscriptionId
                clientSecret
              }
            }
          }
        `,
        variables: {
          ...params,
        },
        authMode: AUTH_MODE,
      })) as CreateCampaignResponse;

      return {
        campaign: data.createCampaign.campaign,
        subscriptionClientSecret: data.createCampaign.subscription.clientSecret,
      };
    } catch (error) {
      const typedError = error as GraphQLError;

      throw new Error(
        `Creating campaign failed with error(s): ${typedError.errors
          .map(({ message }) => message)
          .join()}`
      );
    }
  },
  updateCampaignContent: async (
    campaignId: string,
    groupId: string,
    contentRemoteIds: Array<string>
  ) => {
    try {
      const result = (await API.graphql({
        query: `
          mutation UpdateCampaignContent($campaignId: ID!, $groupId: ID!, $contentRemoteIds: [String]!) {
            updateCampaignContent(campaignId: $campaignId, groupId: $groupId, contentRemoteIds: $contentRemoteIds) {
              id
              remoteId
              message
              link
              image
              video
              createTime
              updateTime
              socialType
            }
          }
        `,
        variables: {
          campaignId,
          groupId,
          contentRemoteIds,
        },
        authMode: AUTH_MODE,
      })) as UpdateCampaignContentResult;

      return result.data.updateCampaignContent;
    } catch (error) {
      throw new ApiError('Update Campaign Content failed', error);
    }
  },
  updateCampaignBudget: async (campaignId: string, priceId: string) => {
    try {
      const result = (await API.graphql({
        query: `
          mutation UpdateCampaignBudget($campaignId: ID!, $priceId: String!) {
            updateCampaignBudget(campaignId: $campaignId, priceId: $priceId) {
              id
              name
              budget
              status
              storeId
              adSets {
                content {
                  id
                  contentId
                  remoteId
                }
              }
            }
          }
        `,
        variables: {
          campaignId,
          priceId,
        },
        authMode: AUTH_MODE,
      })) as UpdateCampaignBudgetResult;

      return result.data.updateCampaignBudget;
    } catch (error) {
      throw new ApiError('Update Campaign Budget failed', error);
    }
  },
  getCampaigns: async (groupId) => {
    try {
      const { data } = (await API.graphql({
        query: `
          query GetCampaigns($groupId: ID!) {
            getCampaigns(groupId: $groupId) {
              id
              name
              budget
              status
              storeId
              adSets {
                content {
                  id
                  contentId
                  remoteId
                }
              }
            }
          }
        `,
        variables: {
          groupId,
        },
        authMode: AUTH_MODE,
      })) as GetCampaignsResponse;

      return data.getCampaigns;
    } catch (error) {
      const typedError = error as GraphQLError;

      throw new Error(
        `Getting campaigns failed with error(s): ${typedError.errors
          .map(({ message }) => message)
          .join()}`
      );
    }
  },
  getCampaignContent: async (campaignId) => {
    try {
      const result = (await API.graphql({
        query: `
          query GetCampaignContent($campaignId: ID!) {
            getCampaignContent(campaignId: $campaignId){
              id
              remoteId
              message
              link
              image
              video
              createTime
              updateTime
              socialType
            }
          }
        `,
        variables: {
          campaignId,
        },
        authMode: AUTH_MODE,
      })) as CampaignContentResponse;

      return result.data.getCampaignContent;
    } catch (error) {
      throw new ApiError('get Campaign Content failed', error);
    }
  },
  getCampaignCommitmentOptions: async () => {
    try {
      const result = (await API.graphql({
        query: `
          query getCampaignCommitmentOptions {
            getCampaignCommitmentOptions {
              idealAdFrequency
              adViewsRate
            }
          }
        `,
        authMode: AUTH_MODE,
      })) as GetCampaignCommitmentOptionsResult;

      return result.data.getCampaignCommitmentOptions;
    } catch (error) {
      throw new ApiError('Getting Campaign Commitment options failed', error);
    }
  },
  // POS
  getPosConfig: async (countryCode) => {
    try {
      const result = (await API.graphql({
        query: `
          query GetPosConfig($countryCode: String!) {
            getPosConfig(countryCode: $countryCode) {
              key
              name
              description
              icon
              integrationType
              integrationInfo {
                url
                steps                
              }
            }
          }
        `,
        variables: {
          countryCode,
        },
        authMode: AUTH_MODE,
      })) as GetPosConfigResult;

      return result.data.getPosConfig;
    } catch (error) {
      throw new ApiError('Getting POS configuration failed', error);
    }
  },
  getCsrpCode: async (groupId: GroupId) => {
    try {
      const result = (await API.graphql({
        query: `mutation CreateCsrpCode($groupId: ID!, $storeId: ID) {
          createCsrpCode(groupId: $groupId, storeId: $storeId) {
            code
          }
        }`,
        variables: {
          groupId,
        },
        authMode: AUTH_MODE,
      })) as GetCsrpCodeResponse;

      return result.data.createCsrpCode.code;
    } catch (error) {
      throw new ApiError('get Campaign Content failed', error);
    }
  },
};

export default api;
