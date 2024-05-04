import { getClient as getSsmClient } from '@utils/ssm-provider';
import { StepFunctions } from 'aws-sdk';
import { CloverNotificationInput } from '../../pos/clover/validators';

interface CloverNotificationRequestEvent {
  headers?: Record<string, string>;
  body?: string;
}

type CloverEvent = {
  objectId: string;
  type: 'CREATE' | 'UPDATE' | 'DELETE';
  ts: number;
};

type CloverParsedEventBody = {
  appId: string;
  merchants: Record<string, Array<CloverEvent>>;
};

const ORDER_EVENT_TYPE_KEY = 'O';

const eventTypeMapper = (
  type: CloverEvent['type']
): 'created' | 'updated' | void => {
  switch (type) {
    case 'CREATE':
      return 'created';
    case 'UPDATE':
      return 'updated';
    default:
      return;
  }
};

export const handler = async (event: CloverNotificationRequestEvent) => {
  console.log(JSON.stringify(event));

  try {
    const stateMachineArn = process.env.STATE_MACHINE_ARN;

    if (!stateMachineArn) {
      throw new Error('Missing state machine ARN');
    }

    const ssmClient = getSsmClient();

    const cloverNotificationVerificationCode =
      await ssmClient.getSecret<string>('CloverVerificationCode');

    if (!cloverNotificationVerificationCode) {
      throw new Error(
        'Missing webhook verification code - unable to check request origin'
      );
    }

    const isRequestFromValidOrigin =
      event.headers &&
      event.headers['X-Clover-Auth'] === cloverNotificationVerificationCode;

    if (!isRequestFromValidOrigin) {
      throw new Error('Request origin not valid');
    }

    const payload = event.body
      ? (JSON.parse(event.body) as CloverParsedEventBody)
      : null;

    if (!payload) {
      throw new Error('Missing payload');
    }

    const receivedMerchants = Object.keys(payload.merchants);

    console.log('receivedMerchants: ', receivedMerchants);

    await Promise.all(
      receivedMerchants.map(async (merchantId) => {
        const merchantEvents = payload.merchants[merchantId];

        console.log('merchantEvents: ', merchantEvents);

        await Promise.all(
          merchantEvents.map(async (merchantEvent) => {
            const [eventTypeKey, orderId] = merchantEvent.objectId.split(':');

            if (eventTypeKey !== ORDER_EVENT_TYPE_KEY) {
              console.log(
                'Unsupported event type key: ',
                JSON.stringify(merchantEvent)
              );
              return;
            }

            const stepFunctions = new StepFunctions();

            const eventType = eventTypeMapper(merchantEvent.type);

            if (!eventType) {
              console.log(
                'Unsupported event type: ',
                JSON.stringify(merchantEvent)
              );
              return;
            }

            const input: CloverNotificationInput = {
              merchantId,
              eventType,
              remoteOrderId: orderId,
            };

            await stepFunctions
              .startExecution({
                stateMachineArn,
                input: JSON.stringify({
                  input,
                  originalEvent: event,
                }),
              })
              .promise();
          })
        );
      })
    );
  } catch (error) {
    console.log(
      'Triggering handle Clover notification step function failed with an error: ',
      error.message
    );
  }

  return {
    statusCode: 200,
  };
};
