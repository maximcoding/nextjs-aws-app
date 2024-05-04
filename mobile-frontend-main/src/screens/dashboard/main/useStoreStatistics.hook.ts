import {
  addDays,
  differenceInDays,
  endOfDay,
  isAfter,
  isBefore,
  isEqual,
  parseISO,
  startOfDay,
} from 'date-fns';
import _chunk from 'lodash/chunk';
import _flatten from 'lodash/flatten';
import _groupBy from 'lodash/groupBy';
import _sum from 'lodash/sum';
import _takeRight from 'lodash/takeRight';
import _uniq from 'lodash/uniq';
import { useMemo } from 'react';

import {
  DateRange,
  useStatistics,
} from '../../../shared/context/StatisticsContext';
import {
  AdSetStatistic,
  CampaignStatistic,
  RangeSummary,
  RangeType,
  Statistics,
} from '../../../types/api';

interface UseStoreStatisticsProps {
  filter: RangeType;
  storeId: string | null;
}

interface SocialSummary {
  reaches: number[];
  reachesTotal: number;
  reachChange: number;
  reactions: number[];
  reactionsTotal: number;
  reactionsChange: number;
  adViews: number[];
  adViewsTotal: number;
  adViewsChange: number;
}

interface CommercialSummary {
  revenues: number[];
  revenuesTotal: number;
  conversions: number[];
  conversionsTotal: number;
  adViews: number[];
  adViewsTotal: number;
  customerBase: number[];
  customerBaseTotal: number;
}

interface CommercialChanges {
  revenueChange: number;
  conversionChange: number;
  adViewsChange: number;
  customerBaseChange: number;
}

interface AudienceSummary {
  genders: { value: number; label: string }[];
  age: { value: number; label: string }[];
  platforms: { value: number; label: string }[];
}

type GroupedAudienceStatistics = Omit<AdSetStatistic, 'statistics'> & {
  statistics: {
    currentScope: Statistics[];
    previousScope: Statistics[];
  };
};

// number of days expected on the chart (if we are missing statistics for some days, we should fill them with 0'es)
const expectedNumberOfDays = {
  '1-day': 1,
  '7-days': 7,
  '14-days': 14,
  '30-days': 28,
};

const isBeforeOrAt = (date: Date, dateToCompare: Date) =>
  isBefore(date, dateToCompare) || isEqual(date, dateToCompare);

const isAfterOrAt = (date: Date, dateToCompare: Date) =>
  isAfter(date, dateToCompare) || isEqual(date, dateToCompare);

export const changeToSevenValues = (
  values: number[],
  filter: RangeType
): number[] => {
  const expectedNumberOfValues = expectedNumberOfDays[filter];
  const fullValues =
    values.length < expectedNumberOfValues
      ? [
          ...new Array(expectedNumberOfValues - values.length).fill(0),
          ...values,
        ]
      : _takeRight(values, expectedNumberOfValues);

  if (expectedNumberOfValues === 1) {
    return fullValues;
  }
  const chunkSize = expectedNumberOfValues / 7;

  const chunked = _chunk(fullValues, chunkSize);

  return chunked.map(_sum);
};

export const groupAndSortStatistics = (
  campaignStatistics: AdSetStatistic,
  { from, to }: DateRange
): GroupedAudienceStatistics => {
  if (!campaignStatistics.statistics.length) {
    return {
      ...campaignStatistics,
      statistics: {
        currentScope: [],
        previousScope: [],
      },
    };
  }

  const sortedStatistics = campaignStatistics.statistics.sort(
    (statisticA, statisticB) =>
      parseISO(statisticA.createdForDay).getTime() -
      parseISO(statisticB.createdForDay).getTime()
  );

  const diff = differenceInDays(from, to);

  const currentScopeEnd = endOfDay(to);
  const currentScopeStart = startOfDay(from);
  const previousScopeEnd = endOfDay(addDays(currentScopeStart, -1));
  const previousScopeStart = startOfDay(addDays(previousScopeEnd, diff));

  const grouped = sortedStatistics.reduce(
    (acc, current) => {
      const currentDate = parseISO(current.createdForDay);

      if (
        isBeforeOrAt(currentDate, currentScopeEnd) &&
        isAfterOrAt(parseISO(current.createdForDay), currentScopeStart)
      ) {
        return {
          ...acc,
          currentScope: [...acc.currentScope, current],
        };
      }

      if (
        isBeforeOrAt(parseISO(current.createdForDay), previousScopeEnd) &&
        isAfterOrAt(parseISO(current.createdForDay), previousScopeStart)
      ) {
        return {
          ...acc,
          previousScope: [...acc.previousScope, current],
        };
      }
      return acc;
    },
    {
      currentScope: [],
      previousScope: [],
    } as {
      currentScope: Statistics[];
      previousScope: Statistics[];
    }
  );

  return {
    ...campaignStatistics,
    statistics: grouped,
  };
};

type Entry = {
  name: string;
  amount: number;
};

const sumEntriesArrays = (
  collection1: Entry[],
  collection2: Entry[]
): Entry[] => {
  const allNames = _uniq([
    ...collection1.map(({ name }) => name),
    ...collection2.map(({ name }) => name),
  ]);

  return allNames.map((entryName) => {
    const collection1Entry = collection1.find(({ name }) => name === entryName);
    const collection2Entry = collection2.find(({ name }) => name === entryName);
    return {
      name: entryName,
      amount: (collection1Entry?.amount || 0) + (collection2Entry?.amount || 0),
    };
  });
};

export const groupAndSumStatisticsPerDay = (
  statistics: Statistics[]
): Statistics[] => {
  const grouped = _groupBy(statistics, ({ createdForDay }) =>
    parseISO(createdForDay).toISOString()
  );

  return Object.entries(grouped).map(([date, groupedStatistics]) =>
    groupedStatistics.reduce(
      (acc, statistic) => {
        return {
          ...acc,
          conversion: acc.conversion + statistic.conversion,
          customerBase: acc.customerBase + statistic.customerBase,
          revenue: acc.revenue + statistic.revenue,
          social: statistic.social.map((socialStatistic) => {
            const accumulatedSocialStatisticForPlatform = acc.social.find(
              ({ platform }) => socialStatistic.platform === platform
            );
            if (!accumulatedSocialStatisticForPlatform) {
              return socialStatistic;
            }
            return {
              platform: socialStatistic.platform,
              adViews:
                accumulatedSocialStatisticForPlatform.adViews +
                socialStatistic.adViews,
              reach:
                accumulatedSocialStatisticForPlatform.reach +
                socialStatistic.reach,
              reactions:
                accumulatedSocialStatisticForPlatform.reactions +
                socialStatistic.reactions,
              budgetSpent:
                accumulatedSocialStatisticForPlatform.budgetSpent +
                socialStatistic.budgetSpent,
              genders: sumEntriesArrays(
                socialStatistic.genders,
                accumulatedSocialStatisticForPlatform.genders
              ),
              ages: sumEntriesArrays(
                socialStatistic.ages,
                accumulatedSocialStatisticForPlatform.ages
              ),
              platforms: sumEntriesArrays(
                socialStatistic.platforms,
                accumulatedSocialStatisticForPlatform.platforms ?? []
              ),
            };
          }),
        };
      },
      {
        conversion: 0,
        createdForDay: date,
        customerBase: 0,
        revenue: 0,
        social: [],
      } as Statistics
    )
  );
};

export const getSocialSummaries = (
  statistics: Statistics[],
  rangeSummaries: RangeSummary[],
  filter: RangeType
): SocialSummary => {
  const socialsGraph = statistics.reduce(
    (stats, statistic) => {
      const socialSummary = statistic.social.reduce(
        (socials, social) => ({
          reach: social.reach + socials.reach,
          reactions: social.reactions + socials.reactions,
          adViews: social.adViews + socials.adViews,
        }),
        {
          reach: 0,
          reactions: 0,
          adViews: 0,
        }
      );

      return {
        reaches: [...stats.reaches, socialSummary.reach],
        reactions: [...stats.reactions, socialSummary.reactions],
        adViews: [...stats.adViews, socialSummary.adViews],
      };
    },
    {
      reaches: [] as number[],
      reactions: [] as number[],
      adViews: [] as number[],
    }
  );

  const totals = rangeSummaries
    .filter(({ rangeType }) => rangeType === filter)
    .reduce(
      (acc, { currentScope, previousScope }) => {
        return {
          currentScopeReach: acc.currentScopeReach + currentScope.reach,
          previousScopeReach:
            acc.previousScopeReach + (previousScope?.reach || 0),
          currentScopeReaction:
            acc.currentScopeReaction + currentScope.reactions,
          previousScopeReaction:
            acc.previousScopeReaction + (previousScope?.reactions || 0),
          currentScopeAdViews: acc.currentScopeAdViews + currentScope.adViews,
          previousScopeAdViews:
            acc.previousScopeAdViews + (previousScope?.adViews || 0),
        };
      },
      {
        currentScopeReach: 0,
        previousScopeReach: 0,
        currentScopeReaction: 0,
        previousScopeReaction: 0,
        currentScopeAdViews: 0,
        previousScopeAdViews: 0,
      }
    );

  const summaries = {
    reachesTotal: totals.currentScopeReach,
    reachChange: calculateChange(
      totals.currentScopeReach,
      totals.previousScopeReach
    ),
    reactionsTotal: totals.currentScopeReaction,
    reactionsChange: calculateChange(
      totals.currentScopeReaction,
      totals.previousScopeReaction
    ),
    adViewsTotal: totals.currentScopeAdViews,
    adViewsChange: calculateChange(
      totals.currentScopeAdViews,
      totals.previousScopeAdViews
    ),
  };

  return {
    ...summaries,
    reaches: changeToSevenValues(socialsGraph.reaches, filter),
    reactions: changeToSevenValues(socialsGraph.reactions, filter),
    adViews: changeToSevenValues(socialsGraph.adViews, filter),
  };
};

const calculateChange = (currentValue: number, previousValue: number) => {
  if (previousValue === 0) {
    return 0;
  }
  return Math.round(
    Math.round(((currentValue - previousValue) / previousValue) * 10000) / 100
  );
};

export const getCommercialSummaries = (
  statistics: Statistics[],
  filter: RangeType
): CommercialSummary => {
  const summaries = statistics.reduce(
    (stats, statistic) => {
      const adViews = statistic.social.reduce(
        (views, social) => views + social.adViews,
        0
      );

      return {
        adViewsTotal: stats.adViewsTotal + adViews,
        adViews: [...stats.adViews, adViews],
        conversionsTotal: stats.conversionsTotal + statistic.conversion,
        conversions: [...stats.conversions, statistic.conversion],
        revenuesTotal: stats.revenuesTotal + statistic.revenue,
        revenues: [...stats.revenues, statistic.revenue],
        customerBaseTotal: stats.customerBaseTotal + statistic.customerBase,
        customerBase: [...stats.customerBase, statistic.customerBase],
      };
    },
    {
      revenues: [],
      revenuesTotal: 0,
      conversions: [],
      conversionsTotal: 0,
      adViews: [],
      adViewsTotal: 0,
      customerBase: [],
      customerBaseTotal: 0,
    } as CommercialSummary
  );

  return {
    ...summaries,
    revenues: changeToSevenValues(summaries.revenues, filter),
    conversions: changeToSevenValues(summaries.conversions, filter),
    adViews: changeToSevenValues(summaries.adViews, filter),
    customerBase: changeToSevenValues(summaries.customerBase, filter),
  };
};

export const getCommercialChanges = (
  current: CommercialSummary,
  previous: CommercialSummary
): CommercialChanges => {
  return {
    revenueChange: calculateChange(
      current.revenuesTotal,
      previous.revenuesTotal
    ),
    conversionChange: calculateChange(
      current.conversionsTotal,
      previous.conversionsTotal
    ),
    adViewsChange: calculateChange(current.adViewsTotal, previous.adViewsTotal),
    customerBaseChange: calculateChange(
      current.customerBaseTotal,
      previous.customerBaseTotal
    ),
  };
};

export const extendAudienceSummary = (
  statistics: { name: string; amount: number }[],
  target: Record<string, number>
): Record<string, number> => {
  return statistics.reduce(
    (acc, current) => {
      const accumulatedValue = acc[current.name] || 0;
      return {
        ...acc,
        [current.name]: accumulatedValue + current.amount,
      };
    },
    { ...target }
  );
};

export const getAudienceSummary = (
  statistics: Statistics[]
): AudienceSummary => {
  const socials = _flatten(statistics.map(({ social }) => social));

  const summary = socials.reduce(
    (acc, current) => {
      const genders = extendAudienceSummary(current.genders, acc.genders);
      const age = extendAudienceSummary(current.ages, acc.age);
      const platforms = extendAudienceSummary(current.platforms, acc.platforms);
      return {
        age,
        genders,
        platforms,
      };
    },
    {
      age: {},
      genders: {},
      platforms: {},
    } as {
      age: Record<string, number>;
      genders: Record<string, number>;
      platforms: Record<string, number>;
    }
  );

  return {
    age: Object.entries(summary.age).map(([label, value]) => ({
      label,
      value,
    })),
    genders: Object.entries(summary.genders).map(([label, value]) => ({
      label,
      value,
    })),
    platforms: Object.entries(summary.platforms).map(([label, value]) => ({
      label,
      value,
    })),
  };
};

export const calculateStatistics = (
  campaignStatistics: CampaignStatistic[],
  filter: RangeType,
  dateRange: DateRange
): SocialSummary &
  AudienceSummary & {
    newAudience: {
      changes: CommercialChanges;
      summaries: CommercialSummary;
    };
    returningAudience: {
      changes: CommercialChanges;
      summaries: CommercialSummary;
    };
    from: Date;
    to: Date;
  } => {
  const { from, to } = dateRange;

  const allSummaries = _flatten(
    campaignStatistics.map((campaignStatistic) =>
      _flatten(
        campaignStatistic.adSetsStatistics.map(
          (adSetStatistic) => adSetStatistic.summaries
        )
      )
    )
  ).filter((summary): summary is RangeSummary => Boolean(summary));

  // campaign summaries grouped by ad set type
  const returningAdSetSummaries = _flatten(
    campaignStatistics.map((campaignStatistic) =>
      _flatten(
        campaignStatistic.adSetsStatistics
          .filter((adSetStatistic) => adSetStatistic.adSetType === 'returning')
          .map((adSetStatistic) => adSetStatistic.summaries)
      )
    )
  ).filter((summary): summary is RangeSummary => Boolean(summary));

  const newAdSetSummaries = _flatten(
    campaignStatistics.map((campaignStatistic) =>
      _flatten(
        campaignStatistic.adSetsStatistics
          .filter((adSetStatistic) => adSetStatistic.adSetType === 'new')
          .map((adSetStatistic) => adSetStatistic.summaries)
      )
    )
  ).filter((summary): summary is RangeSummary => Boolean(summary));

  /*
    Creates a current and previous scopes for all statistics in all campaigns.
    Statistics that are outside of the range are removed
  */
  const filteredAndSortedCampaignStatistics = campaignStatistics.map(
    (campaignStatistic) => ({
      campaignId: campaignStatistic.campaignId,
      adSetsStatistics: campaignStatistic.adSetsStatistics.map(
        (adSetStatistic) => groupAndSortStatistics(adSetStatistic, { from, to })
      ),
    })
  );

  // Merges all current statisctics for campaigns together
  const currentScopeForAllAdSets = _flatten(
    filteredAndSortedCampaignStatistics.map((campaignStatistic) =>
      _flatten(
        campaignStatistic.adSetsStatistics.map(
          (adSetStatistic) => adSetStatistic.statistics.currentScope
        )
      )
    )
  );

  const statisticsAggreagatePerDay = groupAndSumStatisticsPerDay(
    currentScopeForAllAdSets
  );

  const summaries = getSocialSummaries(
    statisticsAggreagatePerDay,
    allSummaries,
    filter
  );

  const calculatedReturningAdSetSummaries = getSocialSummaries(
    statisticsAggreagatePerDay,
    returningAdSetSummaries,
    filter
  );

  const calculatedNewAdSetSummaries = getSocialSummaries(
    statisticsAggreagatePerDay,
    newAdSetSummaries,
    filter
  );

  const audiences = getAudienceSummary(statisticsAggreagatePerDay);

  const newAudiences = filteredAndSortedCampaignStatistics.map(
    (campaignStatistic) =>
      campaignStatistic.adSetsStatistics.find(
        ({ adSetType }) => adSetType === 'new'
      )
  );

  /*
    Merges statistics of all new audiences in all campaigns
  */
  const currentScopesOfNewAudiences = newAudiences
    .map((audienceStatistic) => audienceStatistic?.statistics.currentScope)
    .filter((statistic): statistic is Statistics[] => Boolean(statistic));

  /*
    Merges statistics of all new audiences in all campaigns
  */
  const previousScopesOfNewAudiences = newAudiences
    .map((audienceStatistic) => audienceStatistic?.statistics.previousScope)
    .filter((statistic): statistic is Statistics[] => Boolean(statistic));

  const newAudienceSummaries = {
    current: getCommercialSummaries(
      groupAndSumStatisticsPerDay(_flatten(currentScopesOfNewAudiences)),
      filter
    ),
    previous: getCommercialSummaries(
      groupAndSumStatisticsPerDay(_flatten(previousScopesOfNewAudiences)),
      filter
    ),
  };

  const newAudienceChanges = getCommercialChanges(
    newAudienceSummaries.current,
    newAudienceSummaries.previous
  );

  const returningAudiences = filteredAndSortedCampaignStatistics.map(
    (campaignStatistic) =>
      campaignStatistic.adSetsStatistics.find(
        ({ adSetType }) => adSetType === 'returning'
      )
  );

  const currentScopesOfReturningAudiences = returningAudiences
    .map((audienceStatistic) => audienceStatistic?.statistics.currentScope)
    .filter((statistic): statistic is Statistics[] => Boolean(statistic));

  const previousScopesOfReturningAudiences = returningAudiences
    .map((audienceStatistic) => audienceStatistic?.statistics.previousScope)
    .filter((statistic): statistic is Statistics[] => Boolean(statistic));

  const returningAudienceSummaries = {
    current: getCommercialSummaries(
      groupAndSumStatisticsPerDay(_flatten(currentScopesOfReturningAudiences)),
      filter
    ),
    previous: getCommercialSummaries(
      groupAndSumStatisticsPerDay(_flatten(previousScopesOfReturningAudiences)),
      filter
    ),
  };

  const returningAudienceChanges = getCommercialChanges(
    returningAudienceSummaries.current,
    returningAudienceSummaries.previous
  );

  return {
    from,
    to,
    ...audiences,
    ...summaries,
    newAudience: {
      changes: {
        ...newAudienceChanges,
        // as of RUL-520 Customer Base should be Reach from Summary section, but separated by ad set
        customerBaseChange: calculatedNewAdSetSummaries.reachChange,
      },
      summaries: {
        ...newAudienceSummaries.current,
        customerBase: calculatedNewAdSetSummaries.reaches,
        customerBaseTotal: calculatedNewAdSetSummaries.reachesTotal,
      },
    },
    returningAudience: {
      changes: {
        ...returningAudienceChanges,
        customerBaseChange: calculatedReturningAdSetSummaries.reachChange,
      },
      summaries: {
        ...returningAudienceSummaries.current,
        customerBase: calculatedReturningAdSetSummaries.reaches,
        customerBaseTotal: calculatedReturningAdSetSummaries.reachesTotal,
      },
    },
  };
};

const useStoreStatistics = ({ filter }: UseStoreStatisticsProps) => {
  const { campaignsStatistics, dateRange } = useStatistics();

  const calculatedStatistics = useMemo(() => {
    if (!campaignsStatistics) {
      return null;
    }

    return calculateStatistics(campaignsStatistics, filter, dateRange);
  }, [campaignsStatistics, filter, dateRange]);

  if (!calculatedStatistics) {
    return {
      storeStatistics: null,
    };
  }

  return {
    storeStatistics: {
      from: calculatedStatistics.from,
      to: calculatedStatistics.to,
      reactions: calculatedStatistics.reactions,
      reactionsChange: calculatedStatistics.reactionsChange,
      reactionsTotal: calculatedStatistics.reactionsTotal,

      reaches: calculatedStatistics.reaches,
      reachChange: calculatedStatistics.reachChange,
      reachesTotal: calculatedStatistics.reachesTotal,

      adViews: calculatedStatistics.adViews,
      adViewsChange: calculatedStatistics.adViewsChange,
      adViewsTotal: calculatedStatistics.adViewsTotal,

      platforms: calculatedStatistics.platforms,
      genders: calculatedStatistics.genders,
      age: calculatedStatistics.age,
      returningCustomers: {
        revenues: calculatedStatistics.returningAudience.summaries.revenues,
        revenueChange:
          calculatedStatistics.returningAudience.changes.revenueChange,
        revenuesTotal:
          calculatedStatistics.returningAudience.summaries.revenuesTotal,

        conversions:
          calculatedStatistics.returningAudience.summaries.conversions,
        conversionsChange:
          calculatedStatistics.returningAudience.changes.conversionChange,
        conversionsTotal:
          calculatedStatistics.returningAudience.summaries.conversionsTotal,

        adViews: calculatedStatistics.returningAudience.summaries.adViews,
        adViewsChange:
          calculatedStatistics.returningAudience.changes.adViewsChange,
        adViewsTotal:
          calculatedStatistics.returningAudience.summaries.adViewsTotal,

        customerBase:
          calculatedStatistics.returningAudience.summaries.customerBase,
        customerBaseChange:
          calculatedStatistics.returningAudience.changes.customerBaseChange,
        customerBaseTotal:
          calculatedStatistics.returningAudience.summaries.customerBaseTotal,
      },
      newCustomers: {
        revenues: calculatedStatistics.newAudience.summaries.revenues,
        revenueChange: calculatedStatistics.newAudience.changes.revenueChange,
        revenuesTotal: calculatedStatistics.newAudience.summaries.revenuesTotal,

        conversions: calculatedStatistics.newAudience.summaries.conversions,
        conversionsChange:
          calculatedStatistics.newAudience.changes.conversionChange,
        conversionsTotal:
          calculatedStatistics.newAudience.summaries.conversionsTotal,

        adViews: calculatedStatistics.newAudience.summaries.adViews,
        adViewsChange: calculatedStatistics.newAudience.changes.adViewsChange,
        adViewsTotal: calculatedStatistics.newAudience.summaries.adViewsTotal,

        customerBase: calculatedStatistics.newAudience.summaries.customerBase,
        customerBaseChange:
          calculatedStatistics.newAudience.changes.customerBaseChange,
        customerBaseTotal:
          calculatedStatistics.newAudience.summaries.customerBaseTotal,
      },
    },
  };
};

export default useStoreStatistics;
