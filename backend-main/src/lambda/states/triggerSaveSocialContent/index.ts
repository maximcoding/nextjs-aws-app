import { SaveSocialContentInput } from './validation';
import { Callback, Context } from 'aws-lambda';
import { StepFunctions } from 'aws-sdk';

export const handler = async (
  event: {
    input: SaveSocialContentInput;
  },
  _: Context,
  callback: Callback
): Promise<void> => {
  console.log(event);

  try {
    SaveSocialContentInput.parse(event.input);

    const stateMachineArn = process.env.STATE_MACHINE_ARN;
    if (!stateMachineArn) {
      console.log('No state machine ARN');
      throw new Error('Missing state machine ARN');
    }

    const stepFunctions = new StepFunctions();

    await stepFunctions
      .startExecution({
        stateMachineArn,
        input: JSON.stringify({
          input: {
            groupId: event.input.groupId,
            socialContent: [
              ...event.input.socialContentFacebook,
              ...event.input.socialContentInstagram,
            ],
          },
          originalEvent: event,
        }),
      })
      .promise();

    callback(null, event);
  } catch (error) {
    console.log(
      'Save social content trigger failed with an error: ',
      error.message
    );
    callback(error, event);
  }
};
