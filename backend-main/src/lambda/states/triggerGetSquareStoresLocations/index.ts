import { Callback, Context } from 'aws-lambda';
import { StepFunctions } from 'aws-sdk';
import { GraphQLEvent } from '../../types';
import { GetSquareStoresLocationsInput } from '../../pos/square/SquareDTO';

type TriggerGetSquareStoresLocationsEvent = GraphQLEvent<{
  storeId: string;
}>;

export const handler = async (
  event: TriggerGetSquareStoresLocationsEvent,
  _: Context,
  callback: Callback
) => {
  console.log(event);

  if (!event.arguments.storeId) {
    console.log('Missing "storeId" parameter');
    callback(
      'Failed to trigger getSquareStoresLocations state machine: missing parameters',
      null
    );

    return;
  }

  const stateMachineArn = process.env.STATE_MACHINE_ARN;

  if (!stateMachineArn) {
    console.log('Missing state machine ARN');
    callback(
      'Failed to trigger getSquareStoresLocations state machine: missing stateMachineArn',
      null
    );

    return;
  }

  const stepFunctions = new StepFunctions();

  const input: GetSquareStoresLocationsInput = {
    storeId: event.arguments.storeId,
  };

  try {
    const result = await stepFunctions
      .startSyncExecution({
        stateMachineArn,
        input: JSON.stringify({ input, originalEven: event }),
      })
      .promise();

    if (result.output) {
      const output = JSON.parse(result.output);
      console.log(output);

      callback(null, output);
    } else {
      console.log('No output present. Failed');
      callback(new Error('Step functions failed for unknown reason'), null);
    }
  } catch (error) {
    console.log('Error while executing step functions: ', error.message);
  }
};
