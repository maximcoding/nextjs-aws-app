export interface CreateCampaignParams {
  name: string;
  dailyBudget: number;
  status: CampaignStatus;
}

export interface CreateCampaignResponse {
  id: string;
  success: boolean;
}

export interface UpdateCampaignBudgetParams {
  campaignId: string;
  dailyBudget: string;
}

export interface UpdateCampaignBudgetResponse {
  success: boolean;
}

export interface CreateAudienceParams {
  name: string;
}

export interface CreateAudienceResponse {
  id: string;
  success: boolean;
}

type AudienceUser = {
  email?: string | null;
  phoneNumber?: string | null;
  firstName?: string | null;
  lastName?: string | null;
};

export interface AddUsersToAudienceParams {
  audienceId: string;
  users: AudienceUser[];
}

export interface AddUsersToAudienceResponse {
  audience_id: string;
  session_id: string;
  num_received: number;
  num_invalid_entries: number;
  invalid_entry_samples: string[];
}

export interface CreateAdSetParams {
  name: string;
  campaignId: string;
  audienceId?: string | null;
  excludedAudienceIds?: string[];
  campaignLengthInDays: number;
  countryISO: string;
  address?: string | null;
  addressLatLng?: {
    lat: number;
    lng: number;
  };
}

export interface CreateAdSetResponse {
  id: string;
  success: boolean;
}

export interface CreateCreativesParam {
  postId: string;
  pageId?: string | null;
  igUserId?: string | null;
}

export interface BatchResponse {
  code: number;
  body: string;
}

export interface CreateCreativeResponse {
  error?: unknown | null;
  postId?: string;
  creativeId?: string | null;
}

export type CreateCreativesResponse = CreateCreativeResponse[];

export interface CreateAdsParams {
  creativeIds: string[];
  adSetId: string;
}

export interface CreateAdResponse {
  creativeId: string;
  adId?: string | null;
  error?: unknown | null;
}

export interface RemoveAdsParams {
  adsIds: string[];
}

export interface RemoveAdResponse {
  adId: string;
  error?: unknown | null;
}

export interface DeactivateAdsParams {
  adsIds: string[];
}

export interface DeactivateAdsResponse {
  adId: string;
  error?: unknown | null;
}

export type ExtendAdSetsParams = {
  adSetIds: string[];
  campaignLengthInDays: number;
};

export interface PauseCampaignParams {
  campaignId: string;
}

export interface PauseCampaignResponse {
  success: boolean;
}

export interface PauseAdSetsParams {
  adSetIds: string[];
}

export type CreateAdsResponse = CreateAdResponse[];

export enum CampaignStatus {
  ACTIVE = 'ACTIVE',
  PAUSED = 'PAUSED',
  DELETED = 'DELETED',
  ARCHIVED = 'ARCHIVED',
}

export enum AdSetStatus {
  ACTIVE = 'ACTIVE',
  PAUSED = 'PAUSED',
  INHERITED_FROM_SOURCE = 'INHERITED_FROM_SOURCE',
}

export interface FacebookErrorBaseObject {
  message: string;
  type: string;
  code: number;
  error_user_title?: string;
  error_user_msg?: string;
}
