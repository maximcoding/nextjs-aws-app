import { StepFunctions } from 'aws-sdk';
import { Callback, Context } from 'aws-lambda';
import { handleStepFunctionOutput } from '@utils/step-functions';
import { GraphQLEvent } from '../../types';
import { SetFacebookPage } from '../../social/validators';
import { Group } from '../../group/validators';

type TriggerSetSocialPage = GraphQLEvent<{
  socialId: string;
  pageId: string;
  groupId: string;
  customIntegration?: boolean;
}>;

export const handler = async (
  event: TriggerSetSocialPage,
  _: Context,
  callback: Callback
): Promise<void> => {
  console.log(JSON.stringify({ event }));

  try {
    const input = SetFacebookPage.parse(event.arguments);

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

    Group.parse(output.Payload);

    callback(null, output.Payload);
  } catch (error) {
    console.log('Error while executing step functions: ', error.message);
    callback(error, null);
  }
};
