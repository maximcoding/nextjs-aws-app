import Stripe from 'stripe';
import { PaymentStatus } from '@utils/prisma';

export const fromStripeInvoiceStatusToPaymentStatus = (
  status: Stripe.Invoice.Status
): PaymentStatus => {
  if (status === 'paid') {
    return PaymentStatus.done;
  } else if (['draft', 'open'].includes(status)) {
    return PaymentStatus.incomplete;
  } else {
    return PaymentStatus.failed;
  }
};
