import type {
  CreateUser,
  PageSelected,
  ContentSelected,
  CampaignCreated,
  ManualConnect,
  SubscriptionCreated,
} from '../validators';

export interface TelemetryClient {
  createUser: (body: CreateUser) => Promise<void>;
  pageSelected: (body: PageSelected) => Promise<void>;
  contentSelected: (body: ContentSelected) => Promise<void>;
  manualConnect: (body: ManualConnect) => Promise<void>;
  campaignCreated: (body: CampaignCreated) => Promise<void>;
  subscriptionCreated: (body: SubscriptionCreated) => Promise<void>;
}
