import { Context, Callback } from 'aws-lambda';
import facebookClientFactory from '@utils/facebook-client';
import { StoreAudience } from '../../validators';
import { AudienceIntegrationType } from '@utils/prisma';
import { Consumer } from '../../../consumer/validators';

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

export type AddConsumersToAudiencesEvent = {
  arguments: {
    storeAudiences: StoreAudience[];
    consumers: Consumer[];
  };
};

export const handler = async (
  event: AddConsumersToAudiencesEvent,
  context: Context,
  callback: Callback
): Promise<void> => {
  console.log(JSON.stringify(event), context);

  try {
    if (!event.arguments?.storeAudiences || !event.arguments?.consumers) {
      throw new Error('Missing lambda parameters');
    }

    const { storeAudiences, consumers } = event.arguments;

    const audiencesRemoteIds = storeAudiences
      .map(
        ({ integrations }) =>
          integrations.find(
            ({ type }) => type === AudienceIntegrationType.facebook
          )?.remoteId
      )
      .filter((remoteId): remoteId is string => Boolean(remoteId));

    if (audiencesRemoteIds.length <= 0 || consumers.length <= 0) {
      console.log('Nothing to update! Skipped...');
      return;
    }
    const responses = await Promise.all(
      audiencesRemoteIds.map((remoteId) => {
        return facebookClient.addUsersToAudience({
          audienceId: remoteId,
          users: consumers.map((consumer) => ({
            firstName: consumer.firstName,
            lastName: consumer.lastName,
            phoneNumber: consumer.phoneNumber,
            email: consumer.email,
          })),
        });
      })
    );

    const invalidEntries = responses
      .filter((response) => response !== null)
      .map((data) => data?.data.invalid_entry_samples);

    console.log('Invalid Entries: ', JSON.stringify(invalidEntries));

    return;
  } catch (err) {
    console.log('Failed to update audience in facebook: ', err.message);
    if (err.response) {
      console.log('Error response: ', err.response);
    }
    callback(err, event);
  }
};
