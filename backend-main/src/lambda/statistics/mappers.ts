import { isBefore, parseISO } from 'date-fns';
import _groupBy from 'lodash/groupBy';
import { AdSetStatistic, RangeSummary, Statistic } from './validators';

const getLatestSummary = (statistics: Statistic[]): RangeSummary[] => {
  const latest = statistics.reduce((latestStatistic, currentStatistic) => {
    if (!latestStatistic) {
      return currentStatistic;
    }
    const latestStatisticDate = parseISO(latestStatistic.createdForDay);
    const currentStatisticDate = parseISO(currentStatistic.createdForDay);
    if (isBefore(latestStatisticDate, currentStatisticDate)) {
      return currentStatistic;
    }
    return latestStatistic;
  }, null as Statistic | null);

  return latest?.summaries || [];
};

export const fromCampaignStatisticArrayToCampaignStatistics = (
  statistics: Statistic[]
): AdSetStatistic[] => {
  const groupedStatistics = _groupBy(statistics, 'adSetId');

  return Object.entries(groupedStatistics).map(([adSetId, statistics]) => {
    return {
      adSetId,
      adSetType: statistics[0].type,
      summaries: getLatestSummary(statistics),
      statistics: statistics.map((statistic) => ({
        adSetId,
        summaries: statistic.summaries,
        createdForDay: statistic.createdForDay,
        social: statistic.social,
        revenue: statistic.revenue,
        conversion: statistic.conversion,
        customerBase: statistic.customerBase,
      })),
    };
  });
};
