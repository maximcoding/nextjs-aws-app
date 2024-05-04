import { Context, Callback } from 'aws-lambda';
import StripeClient from '@utils/stripe-client';
import { PaymentStatus } from '.prisma/client';
import { fromStripeInvoiceStatusToPaymentStatus } from '../mappers';

export type GetPaymentStatusEvent = {
  subscriptionId: string;
};

const accessToken = process.env.STRIPE_ACCESS_TOKEN;

const stripe = StripeClient({
  accessToken,
});

export const handler = async (
  event: GetPaymentStatusEvent,
  context: Context,
  callback: Callback
): Promise<PaymentStatus | void> => {
  console.log(event, context);

  try {
    if (!event.subscriptionId) {
      throw new Error('Missing subscription id');
    }

    const subscription = await stripe.getSubscription({
      subscriptionId: event.subscriptionId,
    });

    if (!subscription.invoiceId) {
      throw new Error('Invoice for subscription not found!');
    }

    const invoice = await stripe.getInvoice({
      invoiceId: subscription.invoiceId,
    });

    if (!invoice.status) {
      return PaymentStatus.failed;
    }

    return fromStripeInvoiceStatusToPaymentStatus(invoice.status);
  } catch (err) {
    console.log('Failed to find payment status: ', err.message);
    callback(err, event);
  }
};
