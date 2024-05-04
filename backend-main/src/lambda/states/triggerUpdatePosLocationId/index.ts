import { StepFunctions } from 'aws-sdk';
import { Callback, Context } from 'aws-lambda';
import { GraphQLEvent } from '../../types';
import { handleStepFunctionOutput } from '@utils/step-functions';

export const handler = async (
  event: GraphQLEvent<{
    storeId: string;
    locationId: string;
  }>,
  _: Context,
  callback: Callback
) => {
  console.log(event);

  const stateMachineArn = process.env.STATE_MACHINE_ARN;
  const stepfunctions = new StepFunctions();

  const input = {
    storeId: event.arguments.storeId,
    locationId: event.arguments.locationId,
  };

  if (stateMachineArn) {
    const result = await stepfunctions
      .startSyncExecution({
        stateMachineArn,
        input: JSON.stringify({
          input,
          originalEvent: event,
        }),
      })
      .promise();
    if (result.output) {
      const output = handleStepFunctionOutput(result);

      callback(null, output);
    } else {
      console.log('No output present. Failed');
      callback(new Error('Step functions failed for unknown reason'), null);
    }
  } else {
    console.log('no state machine ARN');
  }

  callback(null, event);
};
