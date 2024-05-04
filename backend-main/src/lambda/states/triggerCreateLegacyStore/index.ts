import { Context } from 'aws-lambda';
import { StepFunctions } from 'aws-sdk';
import { handleStepFunctionOutput } from '@utils/step-functions';

type TriggerCreateLegacyStoreEvent = {
  queryStringParameters?: {
    client_id?: string;
    client_secret?: string;
    integration_token?: string;
  };
};

export const handler = async (
  event: TriggerCreateLegacyStoreEvent,
  context: Context
) => {
  console.log(JSON.stringify({ event, context }));

  try {
    const input = {
      clientId: event.queryStringParameters?.client_id,
      clientSecret: event.queryStringParameters?.client_secret,
      integrationToken: event.queryStringParameters?.integration_token,
    };

    const stateMachineArn = process.env.STATE_MACHINE_ARN;
    if (!stateMachineArn) {
      throw new Error('Missing state machine ARN');
    }

    const stepFunctions = new StepFunctions();

    const result = await stepFunctions
      .startSyncExecution({
        stateMachineArn,
        input: JSON.stringify({
          input,
          originalEvent: event,
        }),
      })
      .promise();

    const output = handleStepFunctionOutput(result);

    console.log('Result to return: ', output);

    return output;
  } catch (error) {
    console.error(
      'Triggering create legacy store failed with an error: ',
      error.message
    );

    return {
      statusCode: '500',
    };
  }
};
