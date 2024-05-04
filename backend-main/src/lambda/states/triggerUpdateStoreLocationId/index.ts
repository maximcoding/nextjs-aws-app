import { StepFunctions } from 'aws-sdk';
import { Callback, Context } from 'aws-lambda';
import { z } from 'zod';
import { GraphQLEvent } from '../../types';
import { handleStepFunctionOutput } from '@utils/step-functions';

const UpdateStoreLocationIdSchema = z.object({
  storeId: z.string().min(1),
  locationId: z.string().min(1),
});
type UpdateStoreLocationId = z.infer<typeof UpdateStoreLocationIdSchema>;

type TriggerUpdateStoreLocationIdEvent = GraphQLEvent<UpdateStoreLocationId>;

export const handler = async (
  event: TriggerUpdateStoreLocationIdEvent,
  context: Context,
  callback: Callback
) => {
  console.log(JSON.stringify({ event, context }));

  try {
    const stateMachineArn = process.env.STATE_MACHINE_ARN;

    if (!stateMachineArn) {
      throw new Error('Missing state machine ARN');
    }

    const input = UpdateStoreLocationIdSchema.parse(event.arguments);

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

    if (!result.output) {
      throw new Error('Not received result output');
    }

    return handleStepFunctionOutput(result);
  } catch (error) {
    console.error(
      'Failed to trigger updating store location ID. Error: ',
      error.message
    );

    callback(error, null);
  }
};
