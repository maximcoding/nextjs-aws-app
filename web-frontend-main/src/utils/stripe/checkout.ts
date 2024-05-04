import getStripe from '@/src/utils/stripe/get-stripejs';

export async function checkout({ lineItems }: any) {
  const stripe = await getStripe();
  if (!stripe) {
    console.log('stripe is undefined');
    return;
  }
  await stripe.redirectToCheckout({
    mode: 'payment',
    lineItems,
    successUrl: `${window.location.origin}?session_id={CHECKOUT_SESSION_ID}`,
    cancelUrl: window.location.origin,
  });
}

// TODO how to use
// <button onClick={(() => {
//   checkout({
//     lineItems: [
//       {
//         price: "price_1KmmMDAFPWVcpdFFZWnMTT7Z",
//         quantity: 1
//       }
//     ]
//   })
