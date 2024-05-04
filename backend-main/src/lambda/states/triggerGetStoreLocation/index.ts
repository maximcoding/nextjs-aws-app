import { Callback, Context } from 'aws-lambda';
import { StepFunctions } from 'aws-sdk';
import { GraphQLEvent } from '../../types';
import { GetStoreLocation, StoreLocation } from '../../store/validators';

type TriggerGetStoreLocationEvent = GraphQLEvent<{
  storeId: string;
}>;

export const handler = async (
  event: TriggerGetStoreLocationEvent,
  _: Context,
  callback: Callback
) => {
  console.log(event);

  const input: GetStoreLocation = event.arguments;

  GetStoreLocation.parse(input);

  const stateMachineArn = process.env.STATE_MACHINE_ARN;

  if (!stateMachineArn) {
    console.log('Missing state machine ARN');
    callback(
      'Failed to trigger getStoreLocation state machine: missing stateMachineArn',
      null
    );

    return;
  }

  const stepFunctions = new StepFunctions();

  try {
    const result = await stepFunctions
      .startSyncExecution({
        stateMachineArn,
        input: JSON.stringify({ input, originalEven: event }),
      })
      .promise();

    if (!result.output) {
      console.log('No output present. Failed');
      callback(new Error('Step functions failed for unknown reason'), null);
      return;
    }

    const output = JSON.parse(result.output);

    StoreLocation.parse(output);

    callback(null, output);
  } catch (error) {
    console.log('Error while executing step functions: ', error.message);
  }
};
