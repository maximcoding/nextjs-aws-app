import { StepFunctions } from 'aws-sdk';
import { Callback, Context } from 'aws-lambda';
import { getIntegrationParameters } from '@utils/pos-helpers';
import { AddTokenInput } from '../../pos/square/SquareDTO';

const LEGACY_MOBILE_REDIRECT_ERROR = 'rulrr://CreateCampaign/StorePOS';
const LEGACY_MOBILE_REDIRECT_SUCCESS =
  'rulrr://CreateCampaign/CampaignAudience';
const LEGACY_MOBILE_REDIRECT_CHOOSE_LOCATION =
  'rulrr://CreateCampaign/SquareStoreLocation';

type SquareAuthRequestEvent = {
  queryStringParameters: {
    code: string;
    response_type: 'code';
    state: string;
  };
};

export const handler = async (
  event: SquareAuthRequestEvent,
  context: Context,
  callback: Callback
) => {
  console.log(event);

  if (!event.queryStringParameters.code) {
    console.log('Missing square shortLivedToken');
    const response = {
      statusCode: 400,
    };
    callback(null, response);
    return;
  }

  const { code, callbacks } = await getIntegrationParameters(
    event.queryStringParameters.state,
    {
      success: LEGACY_MOBILE_REDIRECT_SUCCESS,
      error: LEGACY_MOBILE_REDIRECT_ERROR,
      chooseLocation: LEGACY_MOBILE_REDIRECT_CHOOSE_LOCATION,
    }
  );

  const input: AddTokenInput = {
    shortLivedToken: event.queryStringParameters.code,
    csrpCode: code,
  };

  const stateMachineArn = process.env.STATE_MACHINE_ARN;
  const stepfunctions = new StepFunctions();

  if (stateMachineArn) {
    // wait for the flow to finish, as the user must be in the group before he is logged in
    try {
      const result = await stepfunctions
        .startSyncExecution({
          stateMachineArn,
          input: JSON.stringify({
            input,
            originalEvent: event,
          }),
        })
        .promise();

      if (!result.output) {
        console.log('No output found for step functions');
        throw new Error('Square integration failed');
      }
      const output = JSON.parse(result.output);
      console.log('output', output);

      // Adding sanity param at the end in order to avoid receiving altered store id with some hashes from square
      const params = `storeId=${output.store.Payload.id}&sanity=true`;

      if (output?.locations.Payload.count === 1) {
        const response = {
          statusCode: 303,
          headers: {
            Location: `${callbacks.success}?${params}`,
          },
        };

        callback(null, response);
        return;
      } else {
        const response = {
          statusCode: 303,
          headers: {
            Location: `${callbacks.chooseLocation}?${params}`,
          },
        };

        callback(null, response);
        return;
      }
    } catch (error) {
      const response = {
        statusCode: 303,
        headers: {
          Location: callbacks.error,
        },
      };

      callback(null, response);
    }
  } else {
    console.log('no state machine ARN');
  }
};
