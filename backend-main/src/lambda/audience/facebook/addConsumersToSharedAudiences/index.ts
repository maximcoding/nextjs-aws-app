import { Context, Callback } from 'aws-lambda';
import facebookClientFactory from '@utils/facebook-client';
import { SharedAudience } from '../../validators';
import { AudienceFilterType, AudienceIntegrationType } from '@utils/prisma';
import { Consumer } from '../../../consumer/validators';
import { ZodError } from 'zod';
import { safeValidateSharedAudiences } from '../../utils/safeValidateSharedAudiences';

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
    sharedAudiences: SharedAudience[];
    consumers: Consumer[];
  };
};

export const doesConsumerFitsAudience = (
  consumer: Consumer,
  audience: SharedAudience
): boolean => {
  if (!consumer.lastPurchaseAddress) {
    return false;
  }

  if (audience.filterType === AudienceFilterType.country) {
    return (
      consumer.lastPurchaseAddress.country?.toLowerCase() ===
      audience.filterValue.toLowerCase()
    );
  } else if (audience.filterType === AudienceFilterType.state) {
    return (
      consumer.lastPurchaseAddress.state?.toLowerCase() ===
      audience.filterValue.toLowerCase()
    );
  }

  return false;
};

export const getUpdates = (
  sharedAudiences: SharedAudience[],
  consumers: Consumer[]
): Record<string, Consumer[]> => {
  const consumersParseResult = consumers.reduce(
    (acc, consumer) => {
      const parseResult = Consumer.safeParse(consumer);
      if (parseResult.success) {
        return { ...acc, parsed: [...acc.parsed, parseResult.data] };
      }
      return { ...acc, errors: [...acc.errors, parseResult.error] };
    },
    { parsed: [] as Consumer[], errors: [] as ZodError[] }
  );

  const audiencesParseResult = safeValidateSharedAudiences(sharedAudiences);

  if (consumersParseResult.errors.length > 0) {
    console.log(
      `Errors detected while parsing consumers: ${JSON.stringify(
        consumersParseResult.errors
      )}`
    );
  }

  if (audiencesParseResult.errors.length > 0) {
    console.log(
      `Errors detected while parsing audiences: ${JSON.stringify(
        consumersParseResult.errors
      )}`
    );
  }

  return audiencesParseResult.parsed.reduce((acc, audience) => {
    const remoteId = audience.integrations.find(
      ({ type }) => type === AudienceIntegrationType.facebook
    )?.remoteId;
    if (!remoteId) {
      return acc;
    }
    const matchingConsumers = consumersParseResult.parsed.filter((consumer) => {
      console.log(consumer, audience);
      return doesConsumerFitsAudience(consumer, audience);
    });

    return {
      ...acc,
      [remoteId]: matchingConsumers,
    };
  }, {} as Record<string, Consumer[]>);
};

export const handler = async (
  event: AddConsumersToAudiencesEvent,
  context: Context,
  callback: Callback
): Promise<void> => {
  console.log(JSON.stringify(event), context);

  try {
    if (!event.arguments?.sharedAudiences || !event.arguments?.consumers) {
      throw new Error('Missing lambda parameters');
    }

    const updates = getUpdates(
      event.arguments.sharedAudiences,
      event.arguments.consumers
    );

    const responses = await Promise.all(
      Object.keys(updates).map((audienceId) => {
        if (!updates[audienceId].length) {
          return Promise.resolve(null);
        }
        return facebookClient.addUsersToAudience({
          audienceId,
          users: updates[audienceId].map((consumer) => ({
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
