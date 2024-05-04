import { lazy } from 'react';

export const DynamicUserProfileProvider = lazy(() =>
  import('./userProfile.context').then(({ UserProfileProvider }) => ({
    default: UserProfileProvider,
  }))
);

export const DynamicStatisticsProvider = lazy(() =>
  import('./statistics.context').then(({ StatisticsProvider }) => ({
    default: StatisticsProvider,
  }))
);
