import { StepFunctions } from 'aws-sdk';
import { Callback, Context } from 'aws-lambda';
import { handleStepFunctionOutput } from '@utils/step-functions';
import { GraphQLEvent } from '../../types';
import { ManualAddStoreInput } from '../../pos/validators';

type TriggerManualAddStoreEvent = GraphQLEvent<{
  storeData: ManualAddStoreInput;
}>;

export const handler = async (
  event: TriggerManualAddStoreEvent,
  _: Context,
  callback: Callback
): Promise<void> => {
  console.log(event);

  try {
    const input = ManualAddStoreInput.parse(event.arguments?.storeData);

    const stateMachineArn = process.env.STATE_MACHINE_ARN;
    if (!stateMachineArn) {
      console.log('Missing state machine ARN');
      callback(
        'Failed to trigger addFacebookToken state machine: missing stateMachineArn',
        null
      );
      return;
    }

    const stepfunctions = new StepFunctions();

    const result = await stepfunctions
      .startSyncExecution({
        stateMachineArn,
        input: JSON.stringify({
          input,
          originalEvent: event,
        }),
      })
      .promise();

    const output = handleStepFunctionOutput(result);

    console.log(output);

    callback(null, output);
  } catch (error) {
    console.log('Error while executing step functions: ', error.message);
    callback(error, null);
  }
};
