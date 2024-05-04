import {
  AdSetStatistic,
  CampaignStatistic,
  SocialType,
} from '../../../types/api';

export const filterAndSortStatisticsPayload: AdSetStatistic = {
  adSetId: 'ad-set-id-new',
  adSetType: 'new',
  summaries: [
    {
      rangeType: '1-day',
      currentScope: {
        adViews: 200,
        reactions: 20,
        reach: 100,
      },
      previousScope: {
        adViews: 130,
        reactions: 12,
        reach: 90,
      },
    },
    {
      rangeType: '7-days',
      currentScope: {
        adViews: 1020,
        reactions: 34,
        reach: 240,
      },
      previousScope: {
        adViews: 902,
        reactions: 33,
        reach: 230,
      },
    },
    {
      rangeType: '14-days',
      currentScope: {
        adViews: 3002,
        reactions: 56,
        reach: 350,
      },
      previousScope: {
        adViews: 2987,
        reactions: 40,
        reach: 302,
      },
    },
    {
      rangeType: '30-days',
      currentScope: {
        adViews: 5400,
        reactions: 74,
        reach: 802,
      },
      previousScope: {
        adViews: 4300,
        reactions: 69,
        reach: 796,
      },
    },
  ],
  statistics: [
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
              name: SocialType.Facebook,
              amount: 23,
            },
            {
              name: SocialType.Instagram,
              amount: 23,
            },
          ],
          reach: 120,
          reactions: 5,
          budgetSpent: 200,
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
              name: SocialType.Facebook,
              amount: 23,
            },
            {
              name: SocialType.Instagram,
              amount: 23,
            },
          ],
          reach: 120,
          reactions: 5,
          budgetSpent: 300,
        },
      ],
    },
    {
      conversion: 2,
      createdForDay: new Date('2022-12-19').toISOString(),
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
              name: SocialType.Facebook,
              amount: 23,
            },
            {
              name: SocialType.Instagram,
              amount: 23,
            },
          ],
          reach: 120,
          reactions: 5,
          budgetSpent: 120,
        },
      ],
    },
    {
      conversion: 2,
      createdForDay: new Date('2022-12-20').toISOString(),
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
              name: SocialType.Facebook,
              amount: 23,
            },
            {
              name: SocialType.Instagram,
              amount: 23,
            },
          ],
          reach: 120,
          reactions: 5,
          budgetSpent: 50,
        },
      ],
    },
    {
      conversion: 2,
      createdForDay: new Date('2022-12-21').toISOString(),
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
              name: SocialType.Facebook,
              amount: 23,
            },
            {
              name: SocialType.Instagram,
              amount: 23,
            },
          ],
          reach: 120,
          reactions: 5,
          budgetSpent: 400,
        },
      ],
    },
    {
      conversion: 2,
      createdForDay: new Date('2022-12-22').toISOString(),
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
              name: SocialType.Facebook,
              amount: 23,
            },
            {
              name: SocialType.Instagram,
              amount: 23,
            },
          ],
          reach: 120,
          reactions: 5,
          budgetSpent: 230,
        },
      ],
    },
    {
      conversion: 2,
      createdForDay: new Date('2022-12-23').toISOString(),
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
              name: SocialType.Facebook,
              amount: 23,
            },
            {
              name: SocialType.Instagram,
              amount: 23,
            },
          ],
          reach: 120,
          reactions: 5,
          budgetSpent: 500,
        },
      ],
    },
    {
      conversion: 2,
      createdForDay: new Date('2022-12-24').toISOString(),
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
              name: SocialType.Facebook,
              amount: 23,
            },
            {
              name: SocialType.Instagram,
              amount: 23,
            },
          ],
          reach: 120,
          reactions: 5,
          budgetSpent: 100,
        },
      ],
    },
    {
      conversion: 2,
      createdForDay: new Date('2022-12-25').toISOString(),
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
              name: SocialType.Facebook,
              amount: 23,
            },
            {
              name: SocialType.Instagram,
              amount: 23,
            },
          ],
          reach: 120,
          reactions: 5,
          budgetSpent: 300,
        },
      ],
    },
  ],
};

export const threeDaysAudienceStatistics: AdSetStatistic[] = [
  {
    adSetId: 'ad-set-new',
    adSetType: 'new',
    summaries: [
      {
        rangeType: '1-day',
        currentScope: {
          adViews: 200,
          reactions: 20,
          reach: 100,
        },
        previousScope: {
          adViews: 130,
          reactions: 12,
          reach: 90,
        },
      },
      {
        rangeType: '7-days',
        currentScope: {
          adViews: 1020,
          reactions: 34,
          reach: 240,
        },
        previousScope: {
          adViews: 902,
          reactions: 33,
          reach: 230,
        },
      },
      {
        rangeType: '14-days',
        currentScope: {
          adViews: 3002,
          reactions: 56,
          reach: 350,
        },
        previousScope: {
          adViews: 2987,
          reactions: 40,
          reach: 302,
        },
      },
      {
        rangeType: '30-days',
        currentScope: {
          adViews: 5400,
          reactions: 74,
          reach: 802,
        },
        previousScope: {
          adViews: 4300,
          reactions: 69,
          reach: 796,
        },
      },
    ],
    statistics: [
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
                name: SocialType.Facebook,
                amount: 23,
              },
              {
                name: SocialType.Instagram,
                amount: 23,
              },
            ],
            reach: 120,
            reactions: 5,
            budgetSpent: 200,
          },
        ],
      },
      {
        conversion: 3,
        createdForDay: new Date('2022-12-18').toISOString(),
        customerBase: 101,
        revenue: 0,
        social: [
          {
            adViews: 20,
            ages: [
              {
                name: '18-20',
                amount: 10,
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
                amount: 8,
              },
            ],
            platform: 'facebook',
            platforms: [
              {
                name: SocialType.Facebook,
                amount: 23,
              },
              {
                name: SocialType.Instagram,
                amount: 23,
              },
            ],
            reach: 123,
            reactions: 0,
            budgetSpent: 400,
          },
        ],
      },
      {
        conversion: 5,
        createdForDay: new Date('2022-12-19').toISOString(),
        customerBase: 125,
        revenue: 10000,
        social: [
          {
            adViews: 130,
            ages: [
              {
                name: '18-20',
                amount: 74,
              },
              {
                name: '20-25',
                amount: 56,
              },
            ],
            genders: [
              {
                name: 'male',
                amount: 62,
              },
              {
                name: 'female',
                amount: 68,
              },
            ],
            platform: 'facebook',
            platforms: [
              {
                name: SocialType.Facebook,
                amount: 23,
              },
              {
                name: SocialType.Instagram,
                amount: 23,
              },
            ],
            reach: 200,
            reactions: 10,
            budgetSpent: 0,
          },
        ],
      },
    ],
  },
  {
    adSetId: 'ad-set-returning',
    adSetType: 'returning',
    summaries: [
      {
        rangeType: '1-day',
        currentScope: {
          adViews: 200,
          reactions: 20,
          reach: 100,
        },
        previousScope: {
          adViews: 130,
          reactions: 12,
          reach: 90,
        },
      },
      {
        rangeType: '7-days',
        currentScope: {
          adViews: 1020,
          reactions: 34,
          reach: 240,
        },
        previousScope: {
          adViews: 902,
          reactions: 33,
          reach: 230,
        },
      },
      {
        rangeType: '14-days',
        currentScope: {
          adViews: 3002,
          reactions: 56,
          reach: 350,
        },
        previousScope: {
          adViews: 2987,
          reactions: 40,
          reach: 302,
        },
      },
      {
        rangeType: '30-days',
        currentScope: {
          adViews: 5400,
          reactions: 74,
          reach: 802,
        },
        previousScope: {
          adViews: 4300,
          reactions: 69,
          reach: 796,
        },
      },
    ],
    statistics: [
      {
        conversion: 0,
        createdForDay: new Date('2022-12-17').toISOString(),
        customerBase: 10,
        revenue: 0,
        social: [
          {
            adViews: 10,
            ages: [
              {
                name: '18-20',
                amount: 5,
              },
              {
                name: '20-25',
                amount: 5,
              },
            ],
            genders: [
              {
                name: 'male',
                amount: 4,
              },
              {
                name: 'female',
                amount: 6,
              },
            ],
            platform: 'facebook',
            platforms: [
              {
                name: SocialType.Facebook,
                amount: 23,
              },
              {
                name: SocialType.Instagram,
                amount: 23,
              },
            ],
            reach: 20,
            reactions: 0,
            budgetSpent: 100,
          },
        ],
      },
      {
        conversion: 1,
        createdForDay: new Date('2022-12-18').toISOString(),
        customerBase: 30,
        revenue: 1000,
        social: [
          {
            adViews: 15,
            ages: [
              {
                name: '18-20',
                amount: 8,
              },
              {
                name: '20-25',
                amount: 7,
              },
            ],
            genders: [
              {
                name: 'male',
                amount: 2,
              },
              {
                name: 'female',
                amount: 13,
              },
            ],
            platform: 'facebook',
            platforms: [
              {
                name: SocialType.Facebook,
                amount: 23,
              },
              {
                name: SocialType.Instagram,
                amount: 23,
              },
            ],
            reach: 150,
            reactions: 1,
            budgetSpent: 300,
          },
        ],
      },
      {
        conversion: 2,
        createdForDay: new Date('2022-12-19').toISOString(),
        customerBase: 50,
        revenue: 3000,
        social: [
          {
            adViews: 60,
            ages: [
              {
                name: '18-20',
                amount: 45,
              },
              {
                name: '20-25',
                amount: 15,
              },
            ],
            genders: [
              {
                name: 'male',
                amount: 22,
              },
              {
                name: 'female',
                amount: 38,
              },
            ],
            platform: 'facebook',
            platforms: [
              {
                name: SocialType.Facebook,
                amount: 23,
              },
              {
                name: SocialType.Instagram,
                amount: 23,
              },
            ],
            reach: 150,
            reactions: 5,
            budgetSpent: 200,
          },
        ],
      },
    ],
  },
];

export const threeDaysStatistics: CampaignStatistic[] = [
  {
    campaignId: 'test',
    storeId: 'test-store',
    adSetsStatistics: threeDaysAudienceStatistics,
  },
];
