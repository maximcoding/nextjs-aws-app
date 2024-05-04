import {
  endOfDay,
  isAfter,
  isBefore,
  isEqual,
  parseISO,
  startOfDay,
} from 'date-fns';
import _flatten from 'lodash/flatten';
import { useMemo } from 'react';

import {
  DateRange,
  useStatistics,
} from '../../../shared/context/StatisticsContext';
import { useUserProfile } from '../../../shared/context/UserProfileContext';
import {
  Campaign,
  CampaignStatistic,
  RangeType,
  SocialSummary,
  Statistics,
} from '../../../types/api';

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
      adSetsStatistics: campaignStatistic.adSetsStatistics.map(
        (adSetStatistic) => {
          return {
            ...adSetStatistic,
            statistics: adSetStatistic.statistics.filter(
              ({ createdForDay }) =>
                isAfterOrAt(parseISO(createdForDay), currentScopeStart) &&
                isBeforeOrAt(parseISO(createdForDay), currentScopeEnd)
            ),
          };
        }
      ),
    };
  });
};

const mapCampaignToCampaignWithStatistics = (
  campaign: Campaign,
  summaries: Array<CampaignSummary>
): CampaignWithStatistics => {
  const campaignStatistics = summaries.find(
    (summary) => summary.campaignId === campaign.id
  ) || {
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

const countSummaryValue = ({
  campaignStatistic,
  range,
  key,
}: {
  campaignStatistic: CampaignStatistic;
  range: RangeType;
  key: keyof SocialSummary;
}) => {
  return campaignStatistic.adSetsStatistics
    .flatMap((adSet) =>
      adSet.summaries?.find((summary) => summary.rangeType === range)
    )
    .map((summary) => summary?.currentScope[key])
    .reduce((acc: number, curr) => acc + (curr ?? 0), 0);
};

const calculateCampaign =
  (range: RangeType) =>
  (campaignStatistic: CampaignStatistic): CampaignSummary => {
    const adSetsStatistics = _flatten(
      campaignStatistic.adSetsStatistics.map(({ statistics }) => statistics)
    );

    const adViews = countSummaryValue({
      campaignStatistic,
      range,
      key: 'adViews',
    });
    const reach = countSummaryValue({ campaignStatistic, range, key: 'reach' });

    const campaignSummary = adSetsStatistics.map(calculateStatistic).reduce(
      (summary, current) => {
        return {
          revenue: summary.revenue + current.revenue,

          spent: summary.spent + current.spent,
        };
      },
      {
        revenue: 0,
        spent: 0,
      }
    );

    return {
      ...campaignSummary,
      adViews,
      // because of that: https://rulrr.atlassian.net/browse/RUL-287
      // we are setting  reach to audience
      audience: reach,
      spent: campaignSummary.spent * CAMPAIGN_SPEND_MODIFIER,
      campaignId: campaignStatistic.campaignId,
    };
  };

export const calculateStatistics = (
  campaignsStatistics: Array<CampaignStatistic>,
  range: RangeType
): CampaignSummary[] => {
  return campaignsStatistics.map(calculateCampaign(range));
};

const useCampaignsStatistics = () => {
  const { campaignsStatistics, isFetching, dateRange, statisticsFilter } =
    useStatistics();
  const { campaigns, selectedStoreId } = useUserProfile();

  const campaignsWithStatistics = useMemo(() => {
    const activeStoreCampaigns = selectedStoreId
      ? campaigns.filter(({ storeId }) => storeId === selectedStoreId)
      : campaigns;

    const filteredStatistics = filterStatistics(campaignsStatistics, dateRange);
    const calculatedCampaigns = calculateStatistics(
      filteredStatistics,
      statisticsFilter
    );
    return activeStoreCampaigns.map((campaign) =>
      mapCampaignToCampaignWithStatistics(campaign, calculatedCampaigns)
    );
  }, [
    campaignsStatistics,
    dateRange,
    campaigns,
    selectedStoreId,
    statisticsFilter,
  ]);

  return {
    campaignsWithStatistics,
    isProcessing: isFetching,
  };
};

export default useCampaignsStatistics;
