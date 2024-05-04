export enum InsightsBreakdowns {
  ageAndGender = 'AGE_GENDER',
  publisherPlatform = 'PLATFORM',
}

export interface GetAdSetInsightParams<T = keyof InsightsBreakdowns> {
  adSetId: string;
  date: Date;
  breakBy: T;
}

export interface GetAdSetInsightAgeAndGenderResponse {
  data: InsightAgeAndGender[];
}

export interface GetAdSetInsightPlatformResponse {
  data: InsightPlatform[];
}

export interface GetAdSetSummaryParams {
  adSetId: string;
  startDate: Date;
  endDate: Date;
}

export interface GetAdSetSummaryResponse {
  data: Summary[];
}

export enum PublisherPlatform {
  facebook = 'facebook',
  instagram = 'instagram',
  audientNetwork = 'audience_network',
  messenger = 'messenger',
}

export interface InsightBase {
  impressions: string;
  reach: string;
  spend: string;
  actions: { action_type: string; value: string }[];
  date_start: string;
  date_stop: string;
}

export interface InsightAgeAndGender extends InsightBase {
  age: string;
  gender: string;
}

export interface InsightPlatform extends InsightBase {
  publisher_platform: PublisherPlatform;
}

export interface Summary {
  impressions: string;
  reach: string;
  actions?: { action_type: string; value: string }[];
}
