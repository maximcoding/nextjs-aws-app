import { z } from 'zod';
import { AdSetType, SocialType } from '@utils/prisma';

export const AudienceStatistic = z.object({
  name: z.string(),
  amount: z
    .number()
    .nullable()
    .transform((value) => (typeof value === 'number' ? value : 0)),
});

export type AudienceStatistic = z.infer<typeof AudienceStatistic>;

export const RangeType = z.union([
  z.literal('1-day'),
  z.literal('7-days'),
  z.literal('14-days'),
  z.literal('30-days'),
]);

export type RangeType = z.infer<typeof RangeType>;

export const SocialSummary = z.object({
  reach: z.number(),
  reactions: z.number(),
  adViews: z.number(),
});

export type SocialSummary = z.infer<typeof SocialSummary>;

export const RangeSummary = z.object({
  rangeType: RangeType,
  currentScope: SocialSummary,
  previousScope: SocialSummary.optional().nullable(),
});

export type RangeSummary = z.infer<typeof RangeSummary>;

export const RangeSummaryWithAdSetId = RangeSummary.extend({
  adSetId: z.string().min(1),
});

export type RangeSummaryWithAdSetId = z.infer<typeof RangeSummaryWithAdSetId>;

export const SocialStatistic = z.object({
  reach: z.number(),
  reactions: z.number(),
  adViews: z.number(),
  platform: z.nativeEnum(SocialType),
  platforms: z.array(AudienceStatistic),
  genders: z.array(AudienceStatistic),
  ages: z.array(AudienceStatistic),
  budgetSpent: z.number(),
});

export type SocialStatistic = z.infer<typeof SocialStatistic>;

export const SocialStatistics = z.object({
  adSetId: z.string().min(1),
  createdForDay: z.string(),
  customerBase: z.number(),
  social: z.array(SocialStatistic),
});

export type SocialStatistics = z.infer<typeof SocialStatistics>;

export const CommercialStatistic = z.object({
  adSetId: z.string().min(1),
  revenue: z.number(),
  conversion: z.number(),
  type: z.nativeEnum(AdSetType),
});

export type CommercialStatistic = z.infer<typeof CommercialStatistic>;

export const Statistic = z.object({
  adSetId: z.string().min(1),
  summaries: z.array(RangeSummary).optional().nullable(),
  createdForDay: z.string().min(1),
  social: z.array(SocialStatistic),
  type: z.nativeEnum(AdSetType),
  revenue: z.number(),
  conversion: z.number(),
  customerBase: z.number(),
});

export type Statistic = z.infer<typeof Statistic>;

export const AdSetStatistic = z.object({
  adSetId: z.string().min(1),
  adSetType: z.nativeEnum(AdSetType),
  summaries: z.array(RangeSummary).optional().nullable(),
  statistics: z.array(
    Statistic.omit({
      audienceId: true,
      type: true,
    })
  ),
});

export type AdSetStatistic = z.infer<typeof AdSetStatistic>;

export const CampaignStatistic = z.object({
  storeId: z.string().min(1),
  campaignId: z.string().min(1),
  adSetsStatistics: z.array(AdSetStatistic),
});

export type CampaignStatistic = z.infer<typeof CampaignStatistic>;

export const StoreStatistics = z.array(CampaignStatistic);

export type StoreStatistics = z.infer<typeof StoreStatistics>;
