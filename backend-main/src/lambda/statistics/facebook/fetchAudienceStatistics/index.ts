import { Context, Callback } from 'aws-lambda';
import _groupBy from 'lodash/groupBy';
import facebookClientFactory, {
  GetAdSetInsightAgeAndGenderResponse,
  GetAdSetInsightPlatformResponse,
  PublisherPlatform,
  InsightsBreakdowns,
} from '@utils/facebook-client';
import { AdSet, Campaign } from '../../../campaign/validators';
import { AudienceStatistic, SocialStatistics } from '../../validators';
import { SocialType } from '.prisma/client';

export type FetchAudienceStatisticsEvent = {
  arguments: {
    campaign: Campaign;
    date: string;
  };
};

const appId = process.env.FACEBOOK_APP_ID;
const appSecret = process.env.FACEBOOK_APP_SECRET;
const apiVersion = process.env.FACEBOOK_API_VERSION;
const marketingApiToken = process.env.FACEBOOK_MARKETING_TOKEN;
const marketingApiId = process.env.FACEBOOK_MARKETING_ID;
const businessManagerId = process.env.FACEBOOK_BUSINESS_MANAGER_ID;
const adminSystemUserToken = process.env.FACEBOOK_ADMIN_SYSTEM_USER_TOKEN;
const adminSystemUserId = process.env.FACEBOOK_ADMIN_SYSTEM_USER_ID;

const facebookClient = facebookClientFactory({
  appId,
  appSecret,
  apiVersion,
  marketingApiToken,
  marketingApiId,
  businessManagerId,
  adminSystemUserToken,
  adminSystemUserId,
});

const ALLOWED_PLATFORMS = ['facebook', 'instagram'];

const getReactions = (
  actions?: { action_type: string; value: string }[]
): number => {
  if (!actions) {
    return 0;
  }
  // potentially filter out some of the actions;
  return actions.reduce((aggregate, current) => {
    return aggregate + (parseInt(current?.value) || 0);
  }, 0);
};

const getAges = (
  stats: GetAdSetInsightAgeAndGenderResponse
): AudienceStatistic[] => {
  const ages = stats.data.map(({ age, reach }) => ({
    name: age,
    amount: parseInt(reach) || 0,
  }));

  const groupedAges = _groupBy(ages, 'name');

  return Object.entries(groupedAges).map(([name, ageStat]) => ({
    name,
    amount: ageStat.reduce((agg, curr) => agg + curr.amount, 0),
  }));
};

const getGenders = (
  stats: GetAdSetInsightAgeAndGenderResponse
): AudienceStatistic[] => {
  const aggregates = stats.data.reduce((agg, { gender, reach }) => {
    if (!agg[gender]) {
      agg[gender] = 0;
    }

    return {
      ...agg,
      [gender]: agg[gender] + parseInt(reach),
    };
  }, {} as { [key: string]: number });

  return Object.entries(aggregates).map(([key, value]) => ({
    name: key,
    amount: value,
  }));
};

const getPlatforms = (
  stats: GetAdSetInsightPlatformResponse
): AudienceStatistic[] => {
  const aggregates = stats.data.reduce((agg, { publisher_platform, reach }) => {
    if (!agg[publisher_platform]) {
      agg[publisher_platform] = 0;
    }

    return {
      ...agg,
      [publisher_platform]: agg[publisher_platform] + parseInt(reach),
    };
  }, {} as Record<PublisherPlatform, number>);

  return Object.entries(aggregates)
    .filter(([key]) => ALLOWED_PLATFORMS.includes(key))
    .map(([key, value]) => {
      return {
        name: key,
        amount: value,
      };
    });
};

const fetchAdSetStatistic = async (
  adSet: AdSet,
  date: Date
): Promise<SocialStatistics | null> => {
  const adSetId = adSet.remoteId;

  const adSetResultPerAgeAndGender =
    await facebookClient.getAdSetInsight<InsightsBreakdowns.ageAndGender>({
      adSetId,
      date,
      breakBy: InsightsBreakdowns.ageAndGender,
    });

  const adSetResultPerPlatform =
    await facebookClient.getAdSetInsight<InsightsBreakdowns.publisherPlatform>({
      adSetId,
      date,
      breakBy: InsightsBreakdowns.publisherPlatform,
    });

  console.log(
    'AdSet Insight: ',
    JSON.stringify(adSetResultPerAgeAndGender.data)
  );

  const adSetDataPerAgeAndGender = adSetResultPerAgeAndGender.data?.data;
  const adSetDataPerPlatform = adSetResultPerPlatform.data?.data;
  if (!adSetDataPerAgeAndGender || !adSetDataPerPlatform) {
    return null;
  }

  const { budgetSpent, reach, adViews, reactions } =
    adSetDataPerAgeAndGender.reduce(
      (aggregate, current) => {
        return {
          budgetSpent:
            aggregate.budgetSpent + (parseFloat(current.spend) * 100 || 0),
          reach: aggregate.reach + (parseInt(current.reach) || 0),
          adViews: aggregate.adViews + parseInt(current.impressions),
          reactions: aggregate.reactions + getReactions(current.actions),
        };
      },
      {
        budgetSpent: 0,
        reach: 0,
        adViews: 0,
        reactions: 0,
      }
    );

  const resultStatistic = {
    adSetId: adSet.id,
    createdForDay: date.toISOString(),
    social: [
      {
        reach,
        reactions,
        adViews,
        budgetSpent,
        platform: SocialType.facebook,
        platforms: getPlatforms(adSetResultPerPlatform.data),
        genders: getGenders(adSetResultPerAgeAndGender.data),
        ages: getAges(adSetResultPerAgeAndGender.data),
      },
    ],
    customerBase: reach, // customer reach is a sum of reaches of all socials
  };

  console.log('AdSet Insight Statistics: ', JSON.stringify(resultStatistic));

  return resultStatistic;
};

export const handler = async (
  event: FetchAudienceStatisticsEvent,
  context: Context,
  callback: Callback
): Promise<SocialStatistics[] | void> => {
  console.log(event, context);
  try {
    const campaign = Campaign.parse(event?.arguments?.campaign);

    if (!event?.arguments?.date) {
      throw new Error('Date not found!');
    }

    if (!campaign.adSets?.length || campaign.adSets?.length <= 0) {
      console.log('No adsets found. Skipped');
      return [];
    }

    const date = new Date(event.arguments.date);

    const adSetsStatistics = await Promise.all(
      campaign.adSets.map((adSet) => fetchAdSetStatistic(adSet, date))
    );

    return adSetsStatistics.filter(
      (socialStatistic): socialStatistic is SocialStatistics =>
        Boolean(socialStatistic)
    );
  } catch (err) {
    console.log('Failed to fetch audience statistics: ', err.message);
    callback(err, event);
    return;
  }
};
