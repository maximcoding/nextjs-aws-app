import { StepFunctions } from 'aws-sdk';
import { Callback, Context } from 'aws-lambda';
import { handleStepFunctionOutput } from '@utils/step-functions';
import { GraphQLEvent } from '../../types';
import { AddFacebookToken } from '../../social/validators';
import { Group } from '../../group/validators';

type TriggerAddFacebookTokenEvent = GraphQLEvent<{
  accessToken: string;
  userId: string;
  groupId?: string;
}>;

export const handler = async (
  event: TriggerAddFacebookTokenEvent,
  _: Context,
  callback: Callback
): Promise<void> => {
  console.log(event);

  try {
    const input: AddFacebookToken = {
      shortLivedAccessToken: event.arguments.accessToken,
      appScopedUserId: event.arguments.userId,
      userCognitoId: event.identity.claims.sub,
      groupId: event.arguments.groupId,
    };

    AddFacebookToken.parse(input);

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
