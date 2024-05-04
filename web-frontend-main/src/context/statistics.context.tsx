/* eslint-disable */
import { addDays, endOfDay, startOfDay } from 'date-fns';
import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';

import { CampaignStatistic, GroupId, RangeType } from 'src/types/api';
import { useUserProfileContext } from '@/src/hooks/useUserProfileContext.hook';
import api from '@/src/utils/api/api';

type StatisticsContext = {
  storeId: string | null;
  campaignsStatistics: Array<CampaignStatistic>;
  statisticsFilter: RangeType;
  setStatisticsFilter: (filter: RangeType | string) => void;
  dateRange: DateRange;
  filterOptions: Array<{ value: RangeType; label: string }>;
  fetchCampaignStatisticByGroupId: (groupId: GroupId) => void;
  isStatisticsLoaded: boolean;
  resetStatistics: () => void;
};

export type DateRange = {
  from: Date;
  to: Date;
};

const filterOptions = [
  { value: '1-day' as RangeType, translationLabel: 'dashboard_latest' },
  {
    value: '7-days' as RangeType,
    translationLabel: 'dashboard_lastSevenDays',
  },
  {
    value: '14-days' as RangeType,
    translationLabel: 'dashboard_lastFourteenDays',
  },
  {
    value: '30-days' as RangeType,
    translationLabel: 'dashboard_lastThirtyDays',
  },
];

interface StatisticsProviderProps {
  children: React.ReactNode;
}

// date difference in relation for today depending on filter
const dateModifiers = {
  '1-day': 0,
  '7-days': -6,
  '14-days': -13,
  '30-days': -29,
};
export const getStatisticsRange = (filter: RangeType): DateRange => {
  const to = addDays(new Date(), -1);
  const from = addDays(to, dateModifiers[filter]);

  return {
    from: startOfDay(from),
    to: endOfDay(to),
  };
};

export const StatisticsContext = createContext<StatisticsContext | undefined>(undefined);
export const StatisticsProvider = ({ children }: StatisticsProviderProps) => {
  const { selectedStore } = useUserProfileContext();

  const [statisticsFilter, setStatisticsFilter] = useState<RangeType>('30-days');

  const setStatisticsFilterCallback = useCallback(
    (filter: RangeType | string) => setStatisticsFilter(filter as RangeType),
    [setStatisticsFilter]
  );

  const [isStatisticsLoaded, setIsStatisticsLoaded] = useState(false);

  const [campaignsStatistics, setCampaignsStatistics] = useState<Array<CampaignStatistic>>([]);

  const resetStatistics = useCallback(() => {
    setCampaignsStatistics([]);
    setIsStatisticsLoaded(false);
  }, []);

  const dateRange = useMemo(() => getStatisticsRange(statisticsFilter), [statisticsFilter]);

  const translatedOptions = useMemo(
    () =>
      filterOptions.map(({ value, translationLabel }) => ({
        value,
        label: translationLabel,
        // label: dynamicTranslate(translationLabel, 'needsTranslation'),
      })),
    []
  );

  const activeStoreStatistics = useMemo(() => {
    if (!selectedStore) {
      return campaignsStatistics;
    }
    return campaignsStatistics.filter(({ storeId }) => storeId === selectedStore.id);
    setIsStatisticsLoaded(true);
  }, [campaignsStatistics, selectedStore]);

  const fetchCampaignStatisticByGroupId = useCallback(
    async (groupId: GroupId) => {
      const fetchedStatistics = await api.getGroupStatistics(groupId);
      setCampaignsStatistics(fetchedStatistics || []);
      setIsStatisticsLoaded(true);
    },
    [setCampaignsStatistics, setIsStatisticsLoaded]
  );

  // cleanup hook
  useEffect(() => {
    return () => resetStatistics();
  }, [resetStatistics]);

  const memoizeCampaignStatistic = useMemo(() => {
    return {
      storeId: selectedStore?.id || '',
      campaignsStatistics: activeStoreStatistics,
      statisticsFilter,
      setStatisticsFilter: setStatisticsFilterCallback,
      dateRange,
      filterOptions: translatedOptions,
      fetchCampaignStatisticByGroupId,
      isStatisticsLoaded,
      resetStatistics,
    };
  }, [
    activeStoreStatistics,
    dateRange,
    fetchCampaignStatisticByGroupId,
    isStatisticsLoaded,
    resetStatistics,
    selectedStore?.id,
    setStatisticsFilterCallback,
    statisticsFilter,
    translatedOptions,
  ]);
  return (
    <StatisticsContext.Provider value={memoizeCampaignStatistic}>
      {children}
    </StatisticsContext.Provider>
  );
};
