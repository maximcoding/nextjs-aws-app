import { endOfDay, isAfter, isBefore, isEqual, parseISO, startOfDay } from 'date-fns';
import _flatten from 'lodash/flatten';
import { useMemo, useState } from 'react';

import { DateRange } from '@/src/context/statistics.context';
import { Campaign, CampaignStatistic, Statistics } from 'src/types/api';
import { useUserProfileContext } from '@/src/hooks/useUserProfileContext.hook';
import { useStatistics } from '@/src/hooks/useStatistics.hook';

export type CampaignWithStatistics = Campaign & {
  statistics: {
    adViews?: number;
    spent?: number;
    audience?: number;
    revenue?: number;
  };
};

interface Summary {
  adViews: number;
  revenue: number;
  audience: number;
  spent: number;
}

type CampaignSummary = Summary & {
  campaignId: string;
};

const CAMPAIGN_SPEND_MODIFIER = 2;

const isBeforeOrAt = (date: Date, dateToCompare: Date) =>
  isBefore(date, dateToCompare) || isEqual(date, dateToCompare);

const isAfterOrAt = (date: Date, dateToCompare: Date) =>
  isAfter(date, dateToCompare) || isEqual(date, dateToCompare);

export const filterStatistics = (
  campaignsStatistics: Array<CampaignStatistic>,
  dateRange: DateRange
): Array<CampaignStatistic> => {
  const currentScopeEnd = endOfDay(dateRange.to);
  const currentScopeStart = startOfDay(dateRange.from);

  return campaignsStatistics.map((campaignStatistic) => {
    return {
      ...campaignStatistic,
      adSetsStatistics: campaignStatistic.adSetsStatistics.map((adSetStatistic) => {
        return {
          ...adSetStatistic,
          statistics: adSetStatistic.statistics.filter(
            ({ createdForDay }) =>
              isAfterOrAt(parseISO(createdForDay), currentScopeStart) &&
              isBeforeOrAt(parseISO(createdForDay), currentScopeEnd)
          ),
        };
      }),
    };
  });
};

const mapCampaignToCampaignWithStatistics = (
  campaign: Campaign,
  summaries: Array<CampaignSummary>
): CampaignWithStatistics => {
  const campaignStatistics = summaries.find((summary) => summary.campaignId === campaign.id) || {
    revenue: 0,
    adViews: 0,
    audience: 0,
    spent: 0,
  };

  return {
    ...campaign,
    statistics: campaignStatistics,
  };
};

const calculateStatistic = (statistic: Statistics): Summary => {
  const socialSummary = statistic.social.reduce(
    (summary, { budgetSpent, adViews, reach }) => {
      return {
        adViews: summary.adViews + adViews,
        audience: summary.audience + reach,
        spent: summary.spent + budgetSpent,
      };
    },
    {
      adViews: 0,
      audience: 0,
      spent: 0,
    }
  );
  return {
    ...socialSummary,
    revenue: statistic.revenue,
  };
};

const calculateCampaign = (campaignStatistic: CampaignStatistic): CampaignSummary => {
  const adSetsStatistics = _flatten(
    campaignStatistic.adSetsStatistics.map(({ statistics }) => statistics)
  );

  const campaignSummary = adSetsStatistics.map(calculateStatistic).reduce(
    (summary, current) => {
      return {
        revenue: summary.revenue + current.revenue,
        adViews: summary.adViews + current.adViews,
        audience: summary.audience + current.audience,
        spent: summary.spent + current.spent,
      };
    },
    {
      revenue: 0,
      adViews: 0,
      audience: 0,
      spent: 0,
    }
  );

  return {
    ...campaignSummary,
    spent: campaignSummary.spent * CAMPAIGN_SPEND_MODIFIER,
    campaignId: campaignStatistic.campaignId,
  };
};

export const calculateStatistics = (
  campaignsStatistics: Array<CampaignStatistic>
): CampaignSummary[] => {
  return campaignsStatistics.map(calculateCampaign);
};

const useCampaignsStatistics = () => {
  const { campaignsStatistics, isStatisticsLoaded, dateRange } = useStatistics();
  const { campaigns, selectedStore } = useUserProfileContext();
  const campaignsWithStatistics = useMemo(() => {
    const activeStoreCampaigns = selectedStore
      ? campaigns.filter(({ storeId }) => storeId === selectedStore.id)
      : campaigns;
    const filteredStatistics = filterStatistics(campaignsStatistics, dateRange);
    const calculatedCampaigns = calculateStatistics(filteredStatistics);
    return activeStoreCampaigns.map((campaign) =>
      mapCampaignToCampaignWithStatistics(campaign, calculatedCampaigns)
    );
  }, [campaignsStatistics, dateRange, campaigns, selectedStore]);

  return { campaignsWithStatistics };
};

export default useCampaignsStatistics;
