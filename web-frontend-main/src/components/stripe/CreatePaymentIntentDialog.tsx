import { useCallback, useEffect, useState } from 'react';
import {
  Button,
  Dialog,
  DialogTitle,
  DialogProps,
  DialogActions,
  DialogContent,
  CircularProgress,
} from '@mui/material';
import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import * as React from 'react';
import getStripe from '@/src/utils/stripe/get-stripejs';
import usePayments from '@/src/hooks/usePayments.hook';

const stripePromise = getStripe();
const localhost =
  process.env.NODE_ENV === 'production' ? 'http://localhost:3000' : 'http://localhost:8082';
const return_url = `${localhost}/dashboard/create-campaign/launch`;

interface Props extends DialogProps {
  open: boolean;
  onClose: VoidFunction;
}

/*
 *  !!! FOR YOUR ATTENTION !!!
 *  There is dependency : "pages/api/create-payment-intent.js"
 *  !!! FOR YOUR ATTENTION !!!
 */
export const CreatePaymentIntentDialog = ({ onClose, open }: Props) => {
  const { addPaymentMethod, isLoading } = usePayments();

  const [client_secret_PaymentIntent, setClient_secret_PaymentIntent] = React.useState('');

  const _createPaymentIntent = useCallback(async () => {
    // Create PaymentIntent as soon as the page loads
    fetch('/api/create-payment-intent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: [{ id: 'xl-tshirt' }] }),
    })
      .then((res) => res.json())
      .then((data) => setClient_secret_PaymentIntent(data.clientSecret));
  }, []);

  useEffect(() => {
    if (!client_secret_PaymentIntent) {
      _createPaymentIntent();
    }
  }, [client_secret_PaymentIntent, _createPaymentIntent]);

  const options = {
    // passing the client secret obtained in step 3
    clientSecret: client_secret_PaymentIntent,
    // Fully customizable with appearance API.
    appearance: {},
  };

  return (
    <Dialog maxWidth="xs" onClose={onClose} open={open}>
      <DialogTitle sx={{ pb: 4 }}>Add new card</DialogTitle>
      <DialogContent sx={{ overflow: 'unset' }}>
        <Elements options={options} stripe={stripePromise}>
          <CheckoutForm clientSecret={client_secret_PaymentIntent} />
        </Elements>
      </DialogContent>
    </Dialog>
  );
};

const CheckoutForm = ({ onClose, clientSecret }: any) => {
  const [message, setMessage] = useState(null);
  const [locAmount, setLocAmount] = useState(null);
  const [state, setState] = useState({
    cardNumberComplete: false,
    expiredComplete: false,
    cvcComplete: false,
    cardNumberError: null,
    expiredError: null,
    cvcError: null,
  });
  const stripe = useStripe();
  const elements = useElements();

  if (!clientSecret) {
    return <CircularProgress />;
  }

  // const handleAmount = async (val: string) => {
  //   setLocAmount(val);
  //   fetch('api/stripe_intent', {
  //     method: 'POST',
  //     headers: { 'Content-Type': 'application/json' },
  //     body: JSON.stringify({
  //       amount: val * 100,
  //       payment_intent_id: paymentIntent.paymentIntent,
  //     }),
  //   });
  // };

  useEffect(() => {
    if (!stripe) {
      return;
    }

    // Retrieve the "payment_intent_client_secret" query parameter appended to
    // Grab the client secret from url params
    const clientSecretFromUrl = new URLSearchParams(window.location.search).get(
      'payment_intent_client_secret'
    );
    if (!clientSecretFromUrl) {
      return;
    }
    // Retrieve the PaymentIntent
    stripe.retrievePaymentIntent(clientSecretFromUrl).then(({ paymentIntent }) => {
      // Inspect the PaymentIntent `status` to indicate the status of the payment
      // to your customer.
      //
      // Some payment methods will [immediately succeed or fail][0] upon
      // confirmation, while others will first enter a `processing` state.
      //
      // [0]: https://stripe.com/docs/payments/payment-methods#payment-notification
      switch (paymentIntent?.status) {
        case 'succeeded':
          // @ts-ignore
          setMessage('Success! Payment received.');
          break;

        case 'processing':
          // @ts-ignore
          setMessage("Payment processing. We'll update you when payment is received.");
          break;

        case 'requires_payment_method':
          // Redirect your user back to your payment page to attempt collecting
          // payment again
          // @ts-ignore
          setMessage('Payment failed. Please try another payment method.');
          break;

        default:
          // @ts-ignore
          setMessage('Something went wrong.');
          break;
      }
    });
  }, [stripe]);

  const handleSubmit = async (event: any) => {
    event.preventDefault();
    if (!stripe || !elements) {
      return;
    }

    const { error } = await stripe.confirmPayment({ elements, confirmParams: { return_url } });
    if (error.type === 'card_error' || error.type === 'validation_error') {
      // @ts-ignore
      setMessage(error?.message);
    } else {
      // @ts-ignore
      setMessage('An unexpected error occurred.');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <PaymentElement options={{ layout: 'tabs' }} />
      <DialogButtons onClose={onClose} isDisabled={!stripe} />
      {/* Show any error or success messages */}
      {message && <div id="payment-message">{message}</div>}
    </form>
  );
};

const DialogButtons = ({ onClose, isDisabled }: any) => {
  return (
    <DialogActions>
      <Button color="inherit" variant="outlined" onClick={onClose}>
        Cancel
      </Button>
      <Button disabled={isDisabled} variant="contained" type="submit">
        Add
      </Button>
    </DialogActions>
  );
};
