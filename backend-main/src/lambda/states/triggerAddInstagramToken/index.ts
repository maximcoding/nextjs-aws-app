import { StepFunctions } from 'aws-sdk';
import { Callback, Context } from 'aws-lambda';
import { handleStepFunctionOutput } from '@utils/step-functions';
import { AddInstagramToken } from '../../social/validators';
import { Group } from '../../group/validators';
import { GraphQLEvent } from '../../types';

type TriggerAddInstagramTokenEvent = GraphQLEvent<{
  accessToken: string;
  userId: string;
  groupId?: string;
}>;

export const handler = async (
  event: TriggerAddInstagramTokenEvent,
  _: Context,
  callback: Callback
) => {
  console.log(event);

  try {
    const input: AddInstagramToken = {
      shortLivedAccessToken: event.arguments.accessToken,
      appScopedUserId: event.arguments.userId,
      userCognitoId: event.identity.claims.sub,
      groupId: event.arguments.groupId,
    };

    AddInstagramToken.parse(input);

    const stateMachineArn = process.env.STATE_MACHINE_ARN;
    if (!stateMachineArn) {
      console.log('Missing state machine ARN');
      callback(
        'Failed to trigger addInstagramToken state machine: missing stateMachineArn',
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
