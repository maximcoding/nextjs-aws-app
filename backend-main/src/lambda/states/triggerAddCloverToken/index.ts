import { getIntegrationParameters } from '@utils/pos-helpers';
import { Context } from 'aws-lambda';
import { StepFunctions } from 'aws-sdk';
import DeviceDetector from 'device-detector-js';

interface CloverAuthRequestEvent {
  queryStringParameters: {
    merchant_id: string;
    code: string;
    state: string;
  };
  headers: {
    'User-Agent': string;
  };
}

const LEGACY_MOBILE_REDIRECT = 'rulrr://CreateCampaign/CampaignAudience';
const LEGACY_MOBILE_REDIRECT_ERROR = 'rulrr://CreateCampaign/StorePOS';

export const handler = async (
  event: CloverAuthRequestEvent,
  context: Context
) => {
  console.log(JSON.stringify(event), context);

  const { code, callbacks, websiteRedirectUrl, missingCodeCallback } =
    await getIntegrationParameters(event.queryStringParameters.state, {
      success: LEGACY_MOBILE_REDIRECT,
      error: LEGACY_MOBILE_REDIRECT_ERROR,
    });

  try {
    if (!event?.queryStringParameters.code) {
      console.log('Missing Auth Code inside Request');

      return { statusCode: 400 };
    }

    if (!event?.queryStringParameters.state) {
      console.log('Missing State parameter');

      const deviceDetector = new DeviceDetector();
      const { device } = deviceDetector.parse(event.headers['User-Agent']);

      if (!device || device.type !== 'smartphone') {
        return {
          statusCode: 303,
          headers: {
            Location: websiteRedirectUrl,
          },
        };
      }

      return {
        statusCode: 303,
        headers: {
          Location: `${missingCodeCallback}?finishClover=true`,
        },
      };
    }

    const stateMachineArn = process.env.STATE_MACHINE_ARN;

    if (!stateMachineArn) {
      throw new Error('Missing state machine ARN');
    }

    const stepFunctions = new StepFunctions();

    const input = {
      csrpCode: code,
      authCode: event?.queryStringParameters.code,
      merchantId: event?.queryStringParameters.merchant_id,
    };

    const result = await stepFunctions
      .startSyncExecution({
        stateMachineArn,
        input: JSON.stringify({ input, originalEvent: event }),
      })
      .promise();

    console.log('Add Clover Token result: ', result);

    if (!result.output) {
      throw new Error('Missing output from Step Function');
    }

    const output = JSON.parse(result.output);

    const params = `storeId=${output.store.Payload.id}&sanity=true`;

    return {
      statusCode: 303,
      headers: {
        Location: `${callbacks.success}?${params}`,
      },
    };
  } catch (error) {
    console.log(
      'Failed to trigger addCloverToken step function. Error: ',
      error.message
    );

    return {
      statusCode: 303,
      headers: {
        Location: callbacks.error,
      },
    };
  }
};
