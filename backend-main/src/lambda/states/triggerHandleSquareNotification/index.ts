import { StepFunctions } from 'aws-sdk';
import { EventType } from '@utils/square-client';
import { SquareNotificationEventInput } from '../../pos/square/SquareDTO';
import { SquareNotificationBody } from './SquareNotificationDTO';

type SquareNotificationRequestEvent = {
  body?: string;
};

type PaymentSquareNotificationBody = SquareNotificationBody<{
  payment?: {
    location_id?: string;
    order_id?: string;
    customer_id?: string;
  };
}>;

type InvoiceSquareNotificationBody = SquareNotificationBody<{
  invoice?: {
    id?: string;
    location_id?: string;
    order_id?: string;
    primary_recipient?: {
      customer_id?: string;
      given_name?: string;
      family_name?: string;
      email_address?: string;
      phone_number?: string;
    };
  };
}>;

type AcceptedSquareNotificationBody =
  | PaymentSquareNotificationBody
  | InvoiceSquareNotificationBody;

const AcceptedCreatedEvents = [
  EventType.PaymentCreated,

  // TODO: Remove temporary workaround for invoices
  EventType.InvoiceUpdated,
];

const AcceptedUpdatedEvent = [EventType.PaymentUpdated];

const isPaymentEvent = (
  payload: AcceptedSquareNotificationBody
): payload is PaymentSquareNotificationBody =>
  payload.type === EventType.PaymentCreated ||
  payload.type === EventType.PaymentUpdated;

const isInvoiceEvent = (
  payload: AcceptedSquareNotificationBody
): payload is InvoiceSquareNotificationBody =>
  payload.type === EventType.InvoiceUpdated;

const prepareInput = (
  payload: AcceptedSquareNotificationBody
): SquareNotificationEventInput | null => {
  const getEventData = () => {
    if (
      isPaymentEvent(payload) &&
      payload.data.object.payment &&
      payload.data.object.payment.location_id &&
      payload.data.object.payment.order_id
    ) {
      return {
        locationId: payload.data.object.payment.location_id,
        remoteOrderId: payload.data.object.payment.order_id,
        remoteCustomerId: payload.data.object.payment.customer_id || null,
      };
    }

    if (
      isInvoiceEvent(payload) &&
      payload.data.object.invoice &&
      payload.data.object.invoice.location_id &&
      payload.data.object.invoice.order_id
    ) {
      return {
        locationId: payload.data.object.invoice.location_id,
        remoteOrderId: payload.data.object.invoice.order_id,
        remoteCustomerId:
          payload.data.object.invoice.primary_recipient?.customer_id || null,
      };
    }

    return null;
  };

  if (AcceptedCreatedEvents.includes(payload.type)) {
    const eventData = getEventData();

    if (!eventData) {
      return null;
    }

    return {
      ...eventData,
      eventType: 'created',
    };
  }

  if (AcceptedUpdatedEvent.includes(payload.type)) {
    const eventData = getEventData();

    if (!eventData) {
      return null;
    }

    return {
      ...eventData,
      eventType: 'updated',
    };
  }

  return null;
};

export const handler = async (event: SquareNotificationRequestEvent) => {
  console.log(event);

  try {
    const stateMachineArn = process.env.STATE_MACHINE_ARN;
    const stepFunctions = new StepFunctions();

    if (!stateMachineArn) {
      console.log('Missing state machine ARN');
      throw new Error('Missing state machine ARN');
    }

    const payload = event.body
      ? (JSON.parse(event.body) as AcceptedSquareNotificationBody)
      : null;

    if (
      !payload ||
      ![...AcceptedCreatedEvents, ...AcceptedUpdatedEvent].includes(
        payload.type
      )
    ) {
      console.log(
        'Missing payload or not supported event type: ',
        JSON.stringify(payload)
      );
      throw new Error('Missing payload / Not supported event');
    }

    const input: SquareNotificationEventInput | null = prepareInput(payload);
    console.log('Square notification input: ', input);

    if (!input) {
      console.log(
        'Missing required input parameters - data object, location_id or order_id:',
        JSON.stringify(payload)
      );
      throw new Error('Missing input parameters');
    }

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
    console.log('Failed to trigger Square notification handler');
  }

  return {
    statusCode: 200,
  };
};
