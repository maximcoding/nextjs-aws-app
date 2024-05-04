import allFixtures from '../__fixtures__/';
import { InsightsBreakdowns } from '../insights/insightsTypes';

const facebookClientMock = {
  getAdSetInsight: jest
    .fn()
    .mockResolvedValueOnce(
      allFixtures.insights.getAdSetInsightAgeAndGenderSuccess
    )
    .mockResolvedValueOnce(allFixtures.insights.getAdSetInsightPlatformSuccess),
  getAdSetSummary: jest
    .fn()
    .mockResolvedValue(allFixtures.insights.getAdSetSummarySuccess),
  getCustomAudiencesInsights: jest
    .fn()
    .mockResolvedValue(allFixtures.insights.getCustomAudiencesInsightsSuccess),
};

export default () => facebookClientMock;

export const fixtures = allFixtures;

export { InsightsBreakdowns };
