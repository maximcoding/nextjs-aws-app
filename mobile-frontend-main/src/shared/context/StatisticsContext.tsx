import { addDays, endOfDay, startOfDay } from 'date-fns';
import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';

import { CampaignStatistic, RangeType } from '../../types/api';
import { useTranslation } from './TranslationContext';
import { useUserProfile } from './UserProfileContext';

type StatisticsContext = {
  storeId: string | null;
  campaignsStatistics: Array<CampaignStatistic>;
  setCampaignsStatistics: (value: Array<CampaignStatistic>) => void;
  statisticsFilter: RangeType;
  setStatisticsFilter: (filter: RangeType | string) => void;
  dateRange: DateRange;
  filterOptions: Array<{ value: RangeType; label: string }>;
  setIsFetching: (value: boolean) => void;
  isFetching: boolean;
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

const StatisticsContext = createContext<StatisticsContext | undefined>(
  undefined
);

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

const StatisticsProvider = ({ children }: StatisticsProviderProps) => {
  const { selectedStoreId } = useUserProfile();
  const { dynamicTranslate } = useTranslation();

  const [statisticsFilter, setStatisticsFilter] =
    useState<RangeType>('30-days');

  const setStatisticsFilterCallback = useCallback(
    (filter: RangeType | string) => setStatisticsFilter(filter as RangeType),
    [setStatisticsFilter]
  );

  const [isFetching, setIsFetching] = useState(false);

  const [campaignsStatistics, setCampaignsStatistics] = useState<
    Array<CampaignStatistic>
  >([]);

  const dateRange = useMemo(
    () => getStatisticsRange(statisticsFilter),
    [statisticsFilter]
  );

  const translatedOptions = useMemo(
    () =>
      filterOptions.map(({ value, translationLabel }) => ({
        value,
        label: dynamicTranslate(translationLabel, 'needsTranslation'),
      })),
    [dynamicTranslate]
  );

  const activeStoreStatistics = useMemo(() => {
    if (!selectedStoreId) {
      return campaignsStatistics;
    }
    return campaignsStatistics.filter(
      ({ storeId }) => storeId === selectedStoreId
    );
  }, [campaignsStatistics, selectedStoreId]);

  return (
    <StatisticsContext.Provider
      value={{
        storeId: selectedStoreId,
        campaignsStatistics: activeStoreStatistics,
        statisticsFilter,
        setStatisticsFilter: setStatisticsFilterCallback,
        dateRange,
        filterOptions: translatedOptions,
        setCampaignsStatistics,
        isFetching,
        setIsFetching,
      }}
    >
      {children}
    </StatisticsContext.Provider>
  );
};

const useStatistics = () => {
  const context = useContext(StatisticsContext);

  if (context === undefined) {
    throw new Error('useStatistics must be used within a StatisticsProvider');
  }

  return context;
};

export { StatisticsProvider, useStatistics };
