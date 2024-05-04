import { Callback, Context } from 'aws-lambda';
import { StepFunctions } from 'aws-sdk';

type NotificationRecord = {
  s3: {
    object: {
      key: string;
    };
  };
};

type TriggerProcessLegacyPosCustomersEvent = {
  Records: NotificationRecord[];
};

export const handler = async (
  event: TriggerProcessLegacyPosCustomersEvent,
  context: Context,
  callback: Callback
) => {
  console.log(JSON.stringify({ event, context }));

  try {
    const fileKey = event.Records[0]?.s3.object.key;

    if (!fileKey) {
      throw new Error('Missing file key to process');
    }

    const input = {
      fileKey,
    };

    const stateMachineArn = process.env.STATE_MACHINE_ARN;
    if (!stateMachineArn) {
      throw new Error('Missing state machine ARN');
    }

    const stepFunctions = new StepFunctions();

    await stepFunctions
      .startExecution({
        stateMachineArn,
        input: JSON.stringify({
          input,
          originalEvent: event,
        }),
      })
      .promise();
  } catch (error) {
    console.error(
      'Triggering step function to process legacy POS customers file failed with an error: ',
      error.message
    );

    callback(error, null);
  }
};
