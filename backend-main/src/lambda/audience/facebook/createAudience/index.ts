import { Context, Callback } from 'aws-lambda';
import facebookClientFactory from '@utils/facebook-client';
import { CreateAudience } from '../../validators';
import { AudienceIntegrationType } from '@utils/prisma';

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

export type CreateAudiencesEvent = {
  arguments: {
    name: string;
  };
};

export const handler = async (
  event: CreateAudiencesEvent,
  context: Context,
  callback: Callback
): Promise<CreateAudience | void> => {
  console.log(JSON.stringify(event), context);

  try {
    if (!event.arguments?.name) {
      throw new Error('Audience is missing a name');
    }

    const createNewAudienceResult = await facebookClient.createAudience({
      name: event.arguments.name,
    });

    return {
      name: event.arguments.name,
      integrations: [
        {
          type: AudienceIntegrationType.facebook,
          remoteId: createNewAudienceResult.data.id,
        },
      ],
    };
  } catch (err) {
    console.log('Failed to create audience in facebook: ', err.message);
    if (err.response) {
      console.log('Error response: ', err.response);
    }
    callback(err, event);
  }
};
