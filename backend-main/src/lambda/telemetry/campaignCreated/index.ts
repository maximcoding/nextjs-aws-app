import { Context } from 'aws-lambda';

import telemetry from '../utils';
import { Campaign } from '../../campaign/validators';
import { UserWithGroups } from '../../user/validators';
import { StoreLocation } from '../../store/validators';
import { getCampaignPayload } from '../utils/mappers';

export const handler = async (
  event: {
    arguments: {
      user: UserWithGroups;
      campaign: Campaign;
      location: StoreLocation;
    };
  },
  context: Context
) => {
  console.log({ event, context });
  const { campaign, location, user } = event.arguments;

  const newAdSet = campaign.adSets?.find((adSet) => adSet.adSetType === 'new');
  const returningAdSet = campaign.adSets?.find(
    (adSet) => adSet.adSetType === 'returning'
  );

  const payload = getCampaignPayload({
    campaign,
    newAdSet,
    returningAdSet,
    user,
    location,
  });

  return await telemetry.campaignCreated(payload);
};
