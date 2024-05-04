export interface GraphQLError {
  data: null;
  errors: Array<{
    message: string;
  }>;
}

export interface UpdateUserParams {
  termsAccepted?: boolean;
  fistName?: string;
  lastName?: string;
}

export enum SocialType {
  Facebook = 'facebook',
  Instagram = 'instagram',
}

export type Social = {
  id: string;
  type: SocialType;
  socialData: SocialData;
  createdAt: string;
};

export type SocialData = {
  pageId: string;
  pageName: string;
};

export type GroupId = string;

export type Group = {
  id: GroupId;
  businessName?: string;
  socials?: Array<Social>;
  avatarUrl?: string;
  partiallyIntegrated?: boolean;
};

export interface User {
  cognitoId: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  dialingCode?: string;
  termsAccepted?: boolean;
  stripeId?: string;
  groups?: Array<Group>;
  id: string;
  countryCode?: string;
}

export type GetUserResponse = {
  data: {
    getProfile: User;
  };
};

export type UpdateUserResponse = {
  data: {
    updateProfile: User;
  };
};

export type AddFacebookTokenResponse = {
  data: {
    addFacebookToken: Group;
  };
};

export type AddInstagramTokenResponse = {
  data: {
    addInstagramToken: Group;
  };
};

export interface SocialContent {
  id?: string;
  remoteId: string;
  message?: string;
  link: string;
  image?: string;
  video: string;
  createTime: string;
  updateTime: string;
  socialType: string;
}

export type ContentResponse = {
  data: {
    getSocialContent: {
      content: Array<SocialContent>;
      fbNextUrl: string;
      igNextUrl: string;
    };
  };
};

export type CampaignContentResponse = {
  data: {
    getCampaignContent: Array<SocialContent>;
  };
};

export type SquareCsrpCode = string;

export type GetCsrpCodeResponse = {
  data: {
    createCsrpCode: {
      code: SquareCsrpCode;
    };
  };
};

export interface SquareStoreLocation {
  id: string;
  name?: string;
  businessName?: string;
  phoneNumber?: string;
  address: {
    address?: string;
    locality?: string;
    sublocality?: string;
    administrativeDistrict?: string;
    postalCode?: string;
    country?: string;
  };
}

export type SquareStoresLocationsResponse = {
  data: {
    getSquareStoresLocations: Array<SquareStoreLocation>;
  };
};

export interface Store {
  id: string;
  name?: string;
  address?: StoreLocation;
  avatar?: string;
  pos?: {
    type: string;
    isManuallyConnected: boolean;
  };
}

export type GetStoresResponse = {
  data: {
    getStores: Array<Store>;
  };
};

export interface AddStoreParams {
  groupId: GroupId;
  name: string;
  type: string;
  country: string;
  city: string;
  street: string;
  state?: string;
}

export type AddStoreResponse = {
  data: {
    manualAddStore: Store;
  };
};

export interface BudgetPricing {
  value: string;
  id: string;
}

export interface BudgetOptions {
  serviceFee: string;
  pricingOptions: Array<BudgetPricing>;
}

export type GetBudgetOptionsResponse = {
  data: {
    getBudgetOptions: BudgetOptions;
  };
};

export interface PaymentMethodSetupData {
  ephemeralKey: string;
  setupIntentKey: string;
  customerId: string;
}

export type SetUpPaymentMethodResponse = {
  data: {
    setupStripeIntent: PaymentMethodSetupData;
  };
};

export interface PaymentMethod {
  id: string;
  last4: string;
  brand: string;
}

export type GetPaymentMethodsResponse = {
  data: {
    getPaymentMethods: Array<PaymentMethod>;
  };
};

export interface CreateCampaignParams {
  campaignName: string;
  storeId: string;
  groupId: string;
  contentRemoteIds: Array<string>;
  paymentMethodId: string;
  priceId: string;
  adViewsCommitment: string;
  customersCommitment: string;
  partiallyIntegrated: boolean;
}

export type CampaignStatus = 'active' | 'paused' | 'processing';

export interface Ad {
  id: string;
  remoteId: string;
  contentId: string;
}

export interface AdSet {
  content: Array<Ad>;
}

export interface Campaign {
  id: string;
  budget: string;
  status: CampaignStatus;
  storeId: string;
  name: string;
  adSets: Array<AdSet>;
}

export type SubscriptionClientSecret = string;

export interface Subscription {
  subscriptionId: string;
  clientSecret?: SubscriptionClientSecret;
}

export type CreateCampaignResponse = {
  data: {
    createCampaign: {
      campaign: Campaign;
      subscription: Subscription;
    };
  };
};

export interface StoreLocation {
  addressLine?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  timeZone?: string;
}

export type GetStoreLocationResponse = {
  data: {
    getStoreLocation: StoreLocation;
  };
};

export type UpdateStoreLocationIdResponse = {
  data: {
    updateStoreLocationId: Store;
  };
};

export type GetCampaignsResponse = {
  data: {
    getCampaigns: Array<Campaign>;
  };
};

export type PauseCampaignResponse = {
  data: {
    pauseCampaign: { campaignId: string };
  };
};

export type DeleteUserResponse = {
  data: {
    deleteUser: { deleted: boolean };
  };
};

export type CampaignStatistic = {
  campaignId: string;
  storeId: string;
  adSetsStatistics: AdSetStatistic[];
};

export type SocialSummary = {
  reach: number;
  adViews: number;
  reactions: number;
};

export type RangeType = '1-day' | '7-days' | '14-days' | '30-days';

export type RangeSummary = {
  rangeType: RangeType;
  currentScope: SocialSummary;
  previousScope: SocialSummary;
};

export type AdSetStatistic = {
  adSetId: string;
  summaries?: RangeSummary[];
  adSetType: string;
  statistics: Statistics[];
};

export type Statistics = {
  conversion: number;
  createdForDay: string;
  customerBase: number;
  revenue: number;
  social: {
    adViews: number;
    ages: {
      name: string;
      amount: number;
    }[];
    genders: {
      name: string;
      amount: number;
    }[];
    platform: string;
    platforms: {
      name: string;
      amount: number;
    }[];
    reach: number;
    reactions: number;
    budgetSpent: number;
  }[];
};

export type GetGroupStatisticsResult = {
  data: {
    getGroupStatistics: CampaignStatistic[];
  };
};

export type SocialPage = {
  pageId: string;
  pageName: string;
  address?: {
    city?: string;
    country?: string;
    state?: string;
    street: string;
  };
};

export type GetSocialPagesResult = {
  data: {
    getSocialPages: SocialPage[];
  };
};

export type SetSocialPageResult = {
  data: {
    setSocialPage: Group;
  };
};

export type CampaignCommitmentOptions = {
  idealAdFrequency: string;
  adViewsRate: string;
};

export type GetCampaignCommitmentOptionsResult = {
  data: {
    getCampaignCommitmentOptions: CampaignCommitmentOptions;
  };
};

export type UpdateCampaignContentResult = {
  data: {
    updateCampaignContent: Array<SocialContent>;
  };
};
export type UpdateCampaignBudgetResult = {
  data: {
    updateCampaignBudget: Campaign;
  };
};

export enum IntegrationType {
  Manual = 'manual',
  Webhook = 'webhook',
  PushEvent = 'pushEvent',
}

export type PosConfig = {
  key: string;
  name: string;
  description: string;
  icon: string;
  integrationType: IntegrationType;
  integrationInfo?: {
    steps: string[];
    url?: string;
  };
};

export type GetPosConfigResult = {
  data: {
    getPosConfig: Array<PosConfig>;
  };
};

export type DeleteStoreResult = {
  data: {
    deleteStore: { deleted: boolean };
  };
};

export interface Api {
  updateUser: (params: UpdateUserParams) => Promise<User | void>;
  getUser: () => Promise<User | null | void>;
  addFacebookToken: ({
    accessToken,
    userId,
    groupId,
  }: {
    accessToken: string;
    userId: string;
    groupId?: GroupId;
  }) => Promise<Group | void>;
  addInstagramToken: ({
    accessToken,
    userId,
    groupId,
  }: {
    accessToken: string;
    userId: string;
    groupId?: GroupId;
  }) => Promise<Group | void>;
  getSocialContent: (
    groupId: GroupId,
    url: { fbNextUrl: string; igNextUrl: string }
  ) => Promise<ContentResponse['data']['getSocialContent'] | undefined>;
  getCampaignContent: (
    campaignId: string
  ) => Promise<Array<SocialContent> | void>;
  getCsrpCode: (groupId: GroupId) => Promise<SquareCsrpCode | void>;
  getSquareStoresLocations: (
    storeId: string
  ) => Promise<Array<SquareStoreLocation> | void>;
  updateStoreLocationId: (
    storeId: string,
    locationId: string
  ) => Promise<Store | void>;
  getStores: (groupId: string) => Promise<Array<Store> | void>;
  addStore: (params: AddStoreParams) => Promise<Store | void>;
  getBudgetOptions: () => Promise<BudgetOptions | void>;
  setUpPaymentMethod: () => Promise<PaymentMethodSetupData | void>;
  getPaymentMethods: (stripeId: string) => Promise<Array<PaymentMethod> | void>;
  createCampaign: (params: CreateCampaignParams) => Promise<{
    campaign: Campaign;
    subscriptionClientSecret?: SubscriptionClientSecret;
  } | void>;
  getStoreLocation: (storeId: string) => Promise<StoreLocation | void>;
  getCampaigns: (groupId: GroupId) => Promise<Array<Campaign> | void>;
  pauseCampaign: (campaignId: string) => Promise<string | void>;
  deleteUser: () => Promise<boolean | void>;
  getGroupStatistics: (groupId: string) => Promise<CampaignStatistic[] | void>;
  getSocialPages: (
    groupId: string,
    socialId: string
  ) => Promise<SocialPage[] | void>;
  setSocialPage: (
    groupId: string,
    socialId: string,
    pageId: string,
    customIntegration: boolean
  ) => Promise<Group | void>;
  getCampaignCommitmentOptions: () => Promise<CampaignCommitmentOptions | void>;
  updateCampaignContent: (
    campaignId: string,
    groupId: string,
    contentRemoteIds: Array<string>
  ) => Promise<Array<SocialContent> | void>;
  updateCampaignBudget: (
    campaignId: string,
    priceId: string
  ) => Promise<Campaign | void>;
  getPosConfig: (countryCode: string) => Promise<Array<PosConfig>>;
  deleteStore: (storeId: string) => Promise<boolean>;
}

export type ApiAction = keyof Api;
