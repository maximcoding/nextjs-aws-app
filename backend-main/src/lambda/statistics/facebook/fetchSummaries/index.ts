import { Context, Callback } from 'aws-lambda';
import { addDays, endOfDay, parseISO, startOfDay } from 'date-fns';
import _flatten from 'lodash/flatten';

import facebookClientFactory from '@utils/facebook-client';
import { AdSet, Campaign } from '../../../campaign/validators';
import {
  RangeSummaryWithAdSetId,
  RangeType,
  SocialSummary,
} from '../../validators';

export type FetchSummariesEvent = {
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

// bacause we are not sending hours (only 2023-05-20) to fb and fb treats until like
// 2023-05-20 -> 2023-5-20T23:59:59.999Z so to get 7 days range we need to add 6 days to existing date
const DifferencePerRange: Record<RangeType, number> = {
  '1-day': 0,
  '7-days': -6,
  '14-days': -13,
  '30-days': -29,
};

const getSummary = async (
  adSetRemoteId: string,
  startDate: Date,
  endDate: Date
): Promise<SocialSummary | null> => {
  const response = await facebookClient.getAdSetSummary({
    adSetId: adSetRemoteId,
    startDate: startDate,
    endDate: endDate,
  });

  console.log('AdSet Summary: ', JSON.stringify(response.data));

  const data = response.data.data[0];
  if (!data) {
    return null;
  }

  const resultStatistic = {
    reach: parseInt(data.reach),
    adViews: parseInt(data.impressions),
    reactions:
      data.actions?.reduce((acc, action) => {
        return acc + parseInt(action.value);
      }, 0) || 0,
  };

  console.log('AdSet Summary Statistics: ', JSON.stringify(resultStatistic));

  return resultStatistic;
};

const getSummaryForRange = async (
  adSet: AdSet,
  startDate: Date,
  range: RangeType
): Promise<RangeSummaryWithAdSetId> => {
  const numberOfDaysInRange = DifferencePerRange[range];

  // dates for current scope
  const currentScopeEndDate = endOfDay(startDate);
  const currentScopeStartDate = startOfDay(
    addDays(currentScopeEndDate, numberOfDaysInRange)
  );

  const currentScope = await getSummary(
    adSet.remoteId,
    currentScopeStartDate,
    currentScopeEndDate
  );

  // dates for previous scope
  const previousScopeEndDate = endOfDay(addDays(currentScopeStartDate, -1));
  const previousScopeStartDate = startOfDay(
    addDays(previousScopeEndDate, numberOfDaysInRange)
  );

  const previousScope = await getSummary(
    adSet.remoteId,
    previousScopeStartDate,
    previousScopeEndDate
  );

  return {
    adSetId: adSet.id,
    rangeType: range,
    currentScope: currentScope || { reach: 0, adViews: 0, reactions: 0 },
    previousScope,
  };
};

export const handler = async (
  event: FetchSummariesEvent,
  context: Context,
  callback: Callback
): Promise<RangeSummaryWithAdSetId[] | void> => {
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

    const date = event?.arguments?.date && parseISO(event.arguments.date);

    if (!date) {
      throw new Error('Missing date!');
    }

    const ranges: RangeType[] = ['1-day', '7-days', '14-days', '30-days'];

    const summaries = await Promise.all(
      campaign.adSets.map((adSet) =>
        Promise.all(
          ranges.map((range) => getSummaryForRange(adSet, date, range))
        )
      )
    );

    return _flatten(summaries);
  } catch (err) {
    console.log('Failed to fetch audience statistics: ', err.message);
    callback(err, event);
    return;
  }
};
