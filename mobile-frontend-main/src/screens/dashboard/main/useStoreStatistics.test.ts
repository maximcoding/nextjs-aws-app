import { endOfDay, startOfDay } from 'date-fns';

import { RangeSummary, Statistics } from '../../../types/api';
import {
  filterAndSortStatisticsPayload,
  threeDaysAudienceStatistics,
  threeDaysStatistics,
} from '../_fixtures_/useStatistics';
import {
  calculateStatistics,
  changeToSevenValues,
  getAudienceSummary,
  getCommercialChanges,
  getCommercialSummaries,
  getSocialSummaries,
  groupAndSortStatistics,
  groupAndSumStatisticsPerDay,
} from './useStoreStatistics.hook';

describe('useStoreStatistics', () => {
  describe('getAudienceSummary()', () => {
    // given
    const statistics = threeDaysAudienceStatistics[0].statistics;

    // when
    const audienceSummary = getAudienceSummary(statistics);

    // then
    expect(audienceSummary).toEqual({
      age: [
        {
          label: '18-20',
          value: 107,
        },
        {
          label: '20-25',
          value: 93,
        },
      ],
      genders: [
        {
          label: 'male',
          value: 97,
        },
        {
          label: 'female',
          value: 103,
        },
      ],
      platforms: [
        {
          label: 'facebook',
          value: 69,
        },
        {
          label: 'instagram',
          value: 69,
        },
      ],
    });
  });

  describe('changeToSevenValues()', () => {
    it('should fill missing data with 0s', () => {
      // given
      const values = [1, 2, 3];
      const filter = '7-days';

      // when
      const result = changeToSevenValues(values, filter);

      // then
      expect(result).toEqual([0, 0, 0, 0, 1, 2, 3]);
    });

    it('should group values, if there is more than 7 points', () => {
      // given
      const values = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
      const filter = '14-days';

      // when
      const result = changeToSevenValues(values, filter);

      // then
      expect(result).toEqual([3, 7, 11, 15, 19, 23, 27]);
    });

    it('should fill and group values, if there is more than 7 points, but less then 14', () => {
      // given
      const values = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
      const filter = '14-days';

      // when
      const result = changeToSevenValues(values, filter);

      // then
      expect(result).toEqual([0, 1, 5, 9, 13, 17, 21]);
    });

    it('should scope to last elements, if more values where provided', () => {
      // given
      const values = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
      const filter = '7-days';

      // when
      const result = changeToSevenValues(values, filter);

      // then
      expect(result).toEqual([5, 6, 7, 8, 9, 10, 11]);
    });

    it('should group if more than 28 days where provided', () => {
      // given
      const values = new Array(30).fill(null).map((_, index) => index);
      const filter = '30-days';

      // when
      const result = changeToSevenValues(values, filter);

      // then
      expect(result).toEqual([14, 30, 46, 62, 78, 94, 110]);
    });

    it('should return only one value for 1-day filter', () => {
      // given
      const values = new Array(30).fill(null).map((_, index) => index);
      const filter = '1-day';

      // when
      const result = changeToSevenValues(values, filter);

      // then
      expect(result).toEqual([29]);
    });
  });

  describe('groupAndSortStatistics()', () => {
    it('should return sorted statistics from last two days', () => {
      // when
      const result = groupAndSortStatistics(filterAndSortStatisticsPayload, {
        from: startOfDay(new Date('2022-12-25')),
        to: endOfDay(new Date('2022-12-25')),
      });

      // then
      expect(result).toEqual(
        expect.objectContaining({
          statistics: {
            currentScope: [
              expect.objectContaining({
                createdForDay: new Date('2022-12-25').toISOString(),
              }),
            ],
            previousScope: [
              expect.objectContaining({
                createdForDay: new Date('2022-12-24').toISOString(),
              }),
            ],
          },
        })
      );
    });

    it('should return sorted statistics from last 7 days', () => {
      // when
      const result = groupAndSortStatistics(filterAndSortStatisticsPayload, {
        from: startOfDay(new Date('2022-12-19')),
        to: endOfDay(new Date('2022-12-25')),
      });

      // then
      expect(result).toEqual(
        expect.objectContaining({
          statistics: {
            currentScope: [
              expect.objectContaining({
                createdForDay: new Date('2022-12-19').toISOString(),
              }),
              expect.objectContaining({
                createdForDay: new Date('2022-12-20').toISOString(),
              }),
              expect.objectContaining({
                createdForDay: new Date('2022-12-21').toISOString(),
              }),
              expect.objectContaining({
                createdForDay: new Date('2022-12-22').toISOString(),
              }),
              expect.objectContaining({
                createdForDay: new Date('2022-12-23').toISOString(),
              }),
              expect.objectContaining({
                createdForDay: new Date('2022-12-24').toISOString(),
              }),
              expect.objectContaining({
                createdForDay: new Date('2022-12-25').toISOString(),
              }),
            ],
            previousScope: [
              expect.objectContaining({
                createdForDay: new Date('2022-12-17').toISOString(),
              }),
              expect.objectContaining({
                createdForDay: new Date('2022-12-18').toISOString(),
              }),
            ],
          },
        })
      );
    });

    it('should return all available, if there is not enough data', () => {
      // when
      const result = groupAndSortStatistics(filterAndSortStatisticsPayload, {
        from: startOfDay(new Date('2022-11-25')),
        to: endOfDay(new Date('2022-12-25')),
      });

      // then
      expect(result).toEqual(
        expect.objectContaining({
          statistics: {
            currentScope: [
              expect.objectContaining({
                createdForDay: new Date('2022-12-17').toISOString(),
              }),
              expect.objectContaining({
                createdForDay: new Date('2022-12-18').toISOString(),
              }),
              expect.objectContaining({
                createdForDay: new Date('2022-12-19').toISOString(),
              }),
              expect.objectContaining({
                createdForDay: new Date('2022-12-20').toISOString(),
              }),
              expect.objectContaining({
                createdForDay: new Date('2022-12-21').toISOString(),
              }),
              expect.objectContaining({
                createdForDay: new Date('2022-12-22').toISOString(),
              }),
              expect.objectContaining({
                createdForDay: new Date('2022-12-23').toISOString(),
              }),
              expect.objectContaining({
                createdForDay: new Date('2022-12-24').toISOString(),
              }),
              expect.objectContaining({
                createdForDay: new Date('2022-12-25').toISOString(),
              }),
            ],
            previousScope: [],
          },
        })
      );
    });

    it('should return empty array, if there is no statistics', () => {
      // given
      const noStatisticsCampaign = {
        ...filterAndSortStatisticsPayload,
        statistics: [],
      };
      // when
      const result = groupAndSortStatistics(noStatisticsCampaign, {
        from: startOfDay(new Date('2022-12-25')),
        to: endOfDay(new Date('2022-12-25')),
      });

      // then
      expect(result).toEqual(
        expect.objectContaining({
          statistics: {
            currentScope: [],
            previousScope: [],
          },
        })
      );
    });
  });

  describe('getCommercialSummaries()', () => {
    it('should return summarized statistics for given audience', () => {
      // when
      const summaries = getCommercialSummaries(
        threeDaysAudienceStatistics[0].statistics,
        '7-days'
      );

      // then
      expect(summaries).toEqual(
        expect.objectContaining({
          adViewsTotal: 200,
          adViews: [0, 0, 0, 0, 50, 20, 130],
          conversions: [0, 0, 0, 0, 2, 3, 5],
          conversionsTotal: 10,
          customerBaseTotal: 326,
          customerBase: [0, 0, 0, 0, 100, 101, 125],
          revenuesTotal: 12000,
          revenues: [0, 0, 0, 0, 2000, 0, 10000],
        })
      );
    });
  });

  describe('getCommercialChanges()', () => {
    it('should return summarized statistics for given audience', () => {
      // given
      const summaries = {
        previous: {
          revenues: [240],
          revenuesTotal: 240,
          adViews: [1023],
          adViewsTotal: 1023,
          conversions: [12],
          conversionsTotal: 12,
          customerBase: [12],
          customerBaseTotal: 12,
        },
        current: {
          revenuesTotal: 270,
          revenues: [270],
          adViewsTotal: 970,
          adViews: [970],
          conversionsTotal: 15,
          conversions: [15],
          customerBaseTotal: 12,
          customerBase: [12],
        },
      };

      // when
      const result = getCommercialChanges(
        summaries.current,
        summaries.previous
      );

      // then
      expect(result).toEqual({
        adViewsChange: -5,
        conversionChange: 25,
        customerBaseChange: 0,
        revenueChange: 13,
      });
    });
  });

  describe('getSocialSummaries()', () => {
    it('should return summarized statistics for given audience', () => {
      // when
      const summaries = getSocialSummaries(
        threeDaysAudienceStatistics[0].statistics,
        threeDaysAudienceStatistics[0].summaries || [],
        '7-days'
      );

      // then
      expect(summaries).toEqual(
        expect.objectContaining({
          adViewsTotal: 1020,
          adViews: [0, 0, 0, 0, 50, 20, 130],
          adViewsChange: 13,
          reachesTotal: 240,
          reaches: [0, 0, 0, 0, 120, 123, 200],
          reachChange: 4,
          reactionsTotal: 34,
          reactions: [0, 0, 0, 0, 5, 0, 10],
          reactionsChange: 3,
        })
      );
    });

    it('should handle multiple socials', () => {
      // given
      const statistics: Statistics[] = [
        {
          conversion: 2,
          createdForDay: new Date('2022-12-17').toISOString(),
          customerBase: 100,
          revenue: 2000,
          social: [
            {
              adViews: 50,
              ages: [
                {
                  name: '18-20',
                  amount: 23,
                },
                {
                  name: '20-25',
                  amount: 27,
                },
              ],
              genders: [
                {
                  name: 'male',
                  amount: 23,
                },
                {
                  name: 'female',
                  amount: 27,
                },
              ],
              platform: 'facebook',
              platforms: [
                {
                  name: 'facebook',
                  amount: 123,
                },
              ],
              reach: 120,
              reactions: 5,
              budgetSpent: 2000,
            },
            {
              adViews: 23,
              ages: [
                {
                  name: '18-20',
                  amount: 13,
                },
                {
                  name: '20-25',
                  amount: 10,
                },
              ],
              genders: [
                {
                  name: 'male',
                  amount: 12,
                },
                {
                  name: 'female',
                  amount: 23,
                },
              ],
              platform: 'instagram',
              platforms: [
                {
                  name: 'instagram',
                  amount: 123,
                },
              ],
              reach: 67,
              reactions: 10,
              budgetSpent: 200,
            },
          ],
        },
      ];

      const rangeSummaries: RangeSummary[] = [
        {
          rangeType: '7-days',
          currentScope: {
            reactions: 100,
            adViews: 500,
            reach: 300,
          },
          previousScope: {
            reactions: 100,
            adViews: 600,
            reach: 200,
          },
        },
      ];

      // when
      const summaries = getSocialSummaries(
        statistics,
        rangeSummaries,
        '7-days'
      );

      // then
      expect(summaries).toEqual(
        expect.objectContaining({
          adViews: [0, 0, 0, 0, 0, 0, 73],
          adViewsTotal: 500,
          adViewsChange: -17,
          reaches: [0, 0, 0, 0, 0, 0, 187],
          reachesTotal: 300,
          reachChange: 50,
          reactions: [0, 0, 0, 0, 0, 0, 15],
          reactionsTotal: 100,
          reactionsChange: 0,
        })
      );
    });
  });

  describe('groupAndSumStatisticsPerDay()', () => {
    it('should group statistics by date', () => {
      // given
      const statistics = [
        {
          conversion: 2,
          createdForDay: new Date('2022-12-17').toISOString(),
          customerBase: 100,
          revenue: 2000,
          social: [
            {
              adViews: 50,
              ages: [
                {
                  name: '18-20',
                  amount: 23,
                },
                {
                  name: '20-25',
                  amount: 27,
                },
              ],
              genders: [
                {
                  name: 'male',
                  amount: 23,
                },
                {
                  name: 'female',
                  amount: 27,
                },
              ],
              platform: 'facebook',
              platforms: [
                {
                  name: 'facebook',
                  amount: 23,
                },
                {
                  name: 'instagram',
                  amount: 27,
                },
              ],
              reach: 120,
              reactions: 5,
              budgetSpent: 2000,
            },
          ],
        },
        {
          conversion: 2,
          createdForDay: new Date('2022-12-17').toISOString(),
          customerBase: 100,
          revenue: 2000,
          social: [
            {
              adViews: 50,
              ages: [
                {
                  name: '18-20',
                  amount: 23,
                },
                {
                  name: '20-25',
                  amount: 27,
                },
              ],
              genders: [
                {
                  name: 'male',
                  amount: 23,
                },
                {
                  name: 'female',
                  amount: 27,
                },
              ],
              platform: 'facebook',
              platforms: [
                {
                  name: 'facebook',
                  amount: 23,
                },
                {
                  name: 'instagram',
                  amount: 27,
                },
              ],
              reach: 120,
              reactions: 5,
              budgetSpent: 2000,
            },
          ],
        },
        {
          conversion: 2,
          createdForDay: new Date('2022-12-18').toISOString(),
          customerBase: 100,
          revenue: 2000,
          social: [
            {
              adViews: 50,
              ages: [
                {
                  name: '18-20',
                  amount: 23,
                },
                {
                  name: '20-25',
                  amount: 27,
                },
              ],
              genders: [
                {
                  name: 'male',
                  amount: 23,
                },
                {
                  name: 'female',
                  amount: 27,
                },
              ],
              platform: 'facebook',
              platforms: [
                {
                  name: 'facebook',
                  amount: 23,
                },
                {
                  name: 'instagram',
                  amount: 27,
                },
              ],
              reach: 120,
              reactions: 5,
              budgetSpent: 2000,
            },
          ],
        },
      ];

      // when
      const result = groupAndSumStatisticsPerDay(statistics);

      // then
      expect(result).toEqual([
        {
          conversion: 4,
          createdForDay: new Date('2022-12-17').toISOString(),
          customerBase: 200,
          revenue: 4000,
          social: [
            {
              adViews: 100,
              ages: [
                {
                  name: '18-20',
                  amount: 46,
                },
                {
                  name: '20-25',
                  amount: 54,
                },
              ],
              genders: [
                {
                  name: 'male',
                  amount: 46,
                },
                {
                  name: 'female',
                  amount: 54,
                },
              ],
              platform: 'facebook',
              platforms: [
                {
                  name: 'facebook',
                  amount: 46,
                },
                {
                  name: 'instagram',
                  amount: 54,
                },
              ],
              reach: 240,
              reactions: 10,
              budgetSpent: 4000,
            },
          ],
        },
        {
          conversion: 2,
          createdForDay: new Date('2022-12-18').toISOString(),
          customerBase: 100,
          revenue: 2000,
          social: [
            {
              adViews: 50,
              ages: [
                {
                  name: '18-20',
                  amount: 23,
                },
                {
                  name: '20-25',
                  amount: 27,
                },
              ],
              genders: [
                {
                  name: 'male',
                  amount: 23,
                },
                {
                  name: 'female',
                  amount: 27,
                },
              ],
              platform: 'facebook',
              platforms: [
                {
                  name: 'facebook',
                  amount: 23,
                },
                {
                  name: 'instagram',
                  amount: 27,
                },
              ],
              reach: 120,
              reactions: 5,
              budgetSpent: 2000,
            },
          ],
        },
      ]);
    });
  });

  describe('calculateStatistics()', () => {
    it('should calculate summarized statistics properly', () => {
      const stats = threeDaysStatistics;

      // when
      const result = calculateStatistics(stats, '7-days', {
        to: new Date('2022-12-19'),
        from: new Date('2022-12-12'),
      });

      // then
      expect(result).toEqual(
        expect.objectContaining({
          reactionsTotal: 68,
          reactionsChange: 3,
          reachesTotal: 480,
          reachChange: 4,
          adViewsTotal: 2040,
          adViewsChange: 13,
        })
      );
    });

    it('should calculate summarized statistics statistics for only 2 last days', () => {
      // given
      const stats = threeDaysStatistics;

      // when
      const result = calculateStatistics(stats, '1-day', {
        to: endOfDay(new Date('2022-12-19')),
        from: startOfDay(new Date('2022-12-19')),
      });

      // then
      expect(result).toEqual(
        expect.objectContaining({
          reactionsTotal: 40,
          reactionsChange: 67,
          reachesTotal: 200,
          reachChange: 11,
          adViewsTotal: 400,
          adViewsChange: 54,
        })
      );
    });
  });
});
