import { endOfDay, startOfDay } from 'date-fns';

import { threeDaysAudienceStatistics } from '../_fixtures_/useStatistics';
import {
  calculateStatistics,
  filterStatistics,
} from './useCampaignsStatistics.hook';

describe('useCampaignsStatistics', () => {
  describe('calculateStatistics()', () => {
    it('should return campaign statistics', () => {
      // given
      const statistics = [
        {
          campaignId: 'campaign-id',
          storeId: 'store-id',
          adSetsStatistics: [],
        },
      ];

      // when
      const result = calculateStatistics(statistics, '30-days');

      // then
      expect(result).toEqual([
        {
          campaignId: 'campaign-id',
          adViews: 0,
          spent: 0,
          audience: 0,
          revenue: 0,
        },
      ]);
    });

    it('should return campaign with calculated statistics', () => {
      // given
      const statistics = [
        {
          campaignId: 'campaign-id',
          storeId: 'store-id',
          adSetsStatistics: threeDaysAudienceStatistics,
        },
      ];

      // when
      const result = calculateStatistics(statistics, '30-days');

      // then
      expect(result).toEqual([
        {
          campaignId: 'campaign-id',
          adViews: 10800,
          spent: 2400,
          audience: 1604,
          revenue: 16000,
        },
      ]);
    });
  });

  describe('filterStatistics()', () => {
    it('should filter out all statistics outside given range', () => {
      // given
      const statistics = [
        {
          campaignId: 'campaignId',
          storeId: 'store-id',
          adSetsStatistics: threeDaysAudienceStatistics,
        },
      ];

      // when
      const result = filterStatistics(statistics, {
        from: startOfDay(new Date('2022-12-19')),
        to: endOfDay(new Date('2022-12-19')),
      });

      // then
      expect(result[0].adSetsStatistics[0].statistics).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            createdForDay: new Date('2022-12-19').toISOString(),
          }),
        ])
      );
      expect(result[0].adSetsStatistics[1].statistics).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            createdForDay: new Date('2022-12-19').toISOString(),
          }),
        ])
      );
    });
  });
});
