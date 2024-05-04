import { StepFunctions } from 'aws-sdk';
import { Callback, Context } from 'aws-lambda';
import { EditCampaignBudgetInput } from './validation';
import { handleStepFunctionOutput } from '@utils/step-functions';
import { Campaign } from '../../campaign/validators';

type TriggerEditCampaignBudget = {
  arguments: EditCampaignBudgetInput;
};

export const handler = async (
  event: TriggerEditCampaignBudget,
  _: Context,
  callback: Callback
): Promise<Campaign | void> => {
  console.log(event);

  try {
    const stateMachineArn = process.env.STATE_MACHINE_ARN;
    if (!stateMachineArn) {
      throw new Error('Missing state machine ARN!');
    }
    const validatedInput = EditCampaignBudgetInput.parse(event.arguments);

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
    console.log('output', output);

    return Campaign.parse(output);
  } catch (error) {
    console.log('Error while executing step functions: ', error.message);
    callback(error, event);
  }
};
