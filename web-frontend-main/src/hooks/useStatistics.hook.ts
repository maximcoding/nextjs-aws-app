import { useContext } from 'react';
import { StatisticsContext } from '@/src/context/statistics.context';

export const useStatistics = () => {
  const context = useContext(StatisticsContext);

  if (context === undefined) {
    throw new Error('useStatistics must be used within a StatisticsProvider');
  }

  return context;
};
