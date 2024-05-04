import { StepFunctions } from 'aws-sdk';
import { Callback, Context } from 'aws-lambda';
import { GraphQLEvent } from '../../types';
import { InitializeCampaignInput } from './validation';

export type TriggerInitializeCampaignEvent = GraphQLEvent<unknown> & {
  input: InitializeCampaignInput;
};

export const handler = async (
  event: TriggerInitializeCampaignEvent,
  _: Context,
  callback: Callback
): Promise<void> => {
  console.log(JSON.stringify({ event }));

  InitializeCampaignInput.parse(event.input);

  const stateMachineArn = process.env.STATE_MACHINE_ARN;
  const stepfunctions = new StepFunctions();

  if (stateMachineArn) {
    await stepfunctions
      .startExecution({
        stateMachineArn,
        input: JSON.stringify({
          input: event.input,
          originalEvent: event,
          identity: event.identity,
        }),
      })
      .promise();
  } else {
    console.log('no state machine ARN');
  }

  callback(null, event);
};
