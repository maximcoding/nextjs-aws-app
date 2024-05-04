import { StepFunctions } from 'aws-sdk';
import { Callback, Context } from 'aws-lambda';
import { UpdateCampaignContentInput } from './validation';
import { handleStepFunctionOutput } from '@utils/step-functions';
import { SocialContent } from '../../social/validators';
import { z } from 'zod';

type TriggerUpdateCampaignContent = {
  arguments: UpdateCampaignContentInput;
};

export const handler = async (
  event: TriggerUpdateCampaignContent,
  _: Context,
  callback: Callback
): Promise<SocialContent[] | void> => {
  console.log(event);

  try {
    const stateMachineArn = process.env.STATE_MACHINE_ARN;
    if (!stateMachineArn) {
      throw new Error('Missing state machine ARN!');
    }
    const validatedInput = UpdateCampaignContentInput.parse(event.arguments);

    const stepfunctions = new StepFunctions();
    const result = await stepfunctions
      .startSyncExecution({
        stateMachineArn,
        input: JSON.stringify({
          input: validatedInput,
          originalEvent: event,
        }),
      })
      .promise();

    const output = handleStepFunctionOutput(result);

    return z.array(SocialContent).parse(output);
  } catch (error) {
    console.log('Error while executing step functions: ', error.message);
    callback(error, event);
  }
};
