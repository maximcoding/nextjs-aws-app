import { StepFunctions } from 'aws-sdk';
import { Callback, Context } from 'aws-lambda';
import { PauseCampaignInput } from './validation';

type TriggerActivateCampaignEvent = {
  arguments: PauseCampaignInput;
};

export const handler = async (
  event: TriggerActivateCampaignEvent,
  _: Context,
  callback: Callback
) => {
  console.log(event);

  try {
    const stateMachineArn = process.env.STATE_MACHINE_ARN;
    if (!stateMachineArn) {
      throw new Error('Missing state machine ARN!');
    }
    const validatedInput = PauseCampaignInput.parse(event.arguments);

    const stepfunctions = new StepFunctions();
    await stepfunctions
      .startExecution({
        stateMachineArn,
        input: JSON.stringify({
          input: validatedInput,
          originalEvent: event,
        }),
      })
      .promise();

    return {
      campaignId: event.arguments?.campaignId,
    };
  } catch (error) {
    console.log('Error while executing step functions: ', error.message);
    callback(error, event);
    return;
  }
};
