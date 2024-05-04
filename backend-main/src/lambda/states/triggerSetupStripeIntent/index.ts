import { StepFunctions } from 'aws-sdk';
import { Callback, Context } from 'aws-lambda';
import { GraphQLEvent } from '../../types';
import { StripeSetupIntent } from '../../stripe/validators';

export const handler = async (
  event: GraphQLEvent<unknown>,
  _: Context,
  callback: Callback
) => {
  console.log(event);

  const stateMachineArn = process.env.STATE_MACHINE_ARN;
  const stepfunctions = new StepFunctions();

  if (stateMachineArn) {
    const result = await stepfunctions
      .startSyncExecution({
        stateMachineArn,
        input: JSON.stringify({
          identity: event.identity,
          originalEvent: event,
        }),
      })
      .promise();
    if (result.output) {
      try {
        const output = JSON.parse(result.output);
        StripeSetupIntent.parse(output);
        callback(null, output);
      } catch (err) {
        console.log('Output validation failed: ', err.message);
        callback(new Error('Step functions failed for unknown reason'), null);
      }
    } else {
      console.log('No output present. Failed');
      callback(new Error('Step functions failed for unknown reason'), null);
    }
  } else {
    console.log('no state machine ARN');
  }

  callback(null, event);
};
