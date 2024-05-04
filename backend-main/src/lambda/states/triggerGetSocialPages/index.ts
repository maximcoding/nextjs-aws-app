import { GraphQLEvent } from '../../types';
import { Callback, Context } from 'aws-lambda';
import {
  GetSocialPages,
  SocialPage,
  SocialPageList,
} from '../../social/validators';
import { StepFunctions } from 'aws-sdk';
import { handleStepFunctionOutput } from '@utils/step-functions';

export const handler = async (
  event: GraphQLEvent<{
    groupId: string;
    socialId: string;
  }>,
  context: Context,
  callback: Callback
): Promise<Array<SocialPage> | void> => {
  console.log(event, context);

  try {
    const input: GetSocialPages = {
      groupId: event.arguments.groupId,
      socialId: event.arguments.socialId,
    };

    GetSocialPages.parse(input);

    const stateMachineArn = process.env.STATE_MACHINE_ARN;
    if (!stateMachineArn) {
      console.log('Missing state machine ARN');
      callback(
        'Failed to trigger get social pages state machine: missing stateMachineArn',
        null
      );
      return;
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

    SocialPageList.parse(output.Payload);

    return output.Payload;
  } catch (error) {
    console.log(
      'Executing get social pages steps function failed with an error: ',
      error.message
    );
    callback(error, null);
  }
};
