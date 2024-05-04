import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import getStripe from '@/src/utils/stripe/get-stripejs';
import { Button } from '@mui/material';

const stripePromise = getStripe();

const handleSubmit = (stripe: any, elements: any) => async () => {
  const cardElement = elements.getElement(CardElement);
  const { error, paymentMethod } = await stripe.createPaymentMethod({
    type: 'card',
    card: cardElement,
  });
  if (error) {
    console.log('[error]', error);
  } else {
    console.log('[PaymentMethod]', paymentMethod);
    // ... POST: /api/charge/user
  }
};

const CardForm = () => {
  const stripe = useStripe();
  const elements = useElements();
  return (
    <>
      <h1>stripe form</h1>
      <CardElement />
      <Button onClick={handleSubmit(stripe, elements)}>Payment 1</Button>
    </>
  );
};

export const AddNewStripeCard = () => (
  <Elements stripe={stripePromise}>
    <CardForm />
  </Elements>
);
