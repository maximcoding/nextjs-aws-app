import { StepFunctions } from 'aws-sdk';
import {
  HandleStripeNotificationInput,
  StripeNotification,
} from './validators';
import { getClient as getSSMProviderClient } from '@utils/ssm-provider';

const ssmProvider = getSSMProviderClient();

type SquareNotificationRequestEvent = {
  body?: string;
};

export const handler = async (event: SquareNotificationRequestEvent) => {
  const stateMachineArn = process.env.STATE_MACHINE_ARN;
  const stepfunctions = new StepFunctions();
  console.log(JSON.stringify(event));
  try {
    const payload = event.body
      ? (JSON.parse(event.body) as StripeNotification)
      : null;

    console.log('event.body:', payload);

    const parsedPayload = StripeNotification.parse(payload);

    const serviceFee = await ssmProvider.getProperty<string>('service-fee');

    if (!serviceFee) {
      throw new Error('Missing sercice fee in system parameters!');
    }

    const input: HandleStripeNotificationInput = {
      paymentId: parsedPayload?.data?.object?.subscription,
      status: parsedPayload?.data?.object?.status,
      budget: `${parsedPayload?.data?.object.total}`,
      serviceFee: serviceFee,
    };

    const parsedInput = HandleStripeNotificationInput.parse(input);

    if (stateMachineArn) {
      await stepfunctions
        .startExecution({
          stateMachineArn,
          input: JSON.stringify({
            input: parsedInput,
            originalEvent: event,
          }),
        })
        .promise();

      // always return 200
    } else {
      console.log('no state machine ARN');
    }
  } catch (error) {
    console.log('Failed to trigger HandleStripeNotification: ', error.message);
    console.log(error);
    return {
      statusCode: 400,
    };
  }
  return {
    statusCode: 200,
  };
};
