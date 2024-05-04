import { useCallback, useEffect, useState } from 'react';
// @mui
import {
  Button,
  Dialog,
  DialogTitle,
  DialogProps,
  DialogActions,
  DialogContent,
  Grid,
  Box,
  Stack,
  TextField,
  InputAdornment,
  IconButton,
  Container,
  CircularProgress,
} from '@mui/material';
import MenuPopover from '@/src/components/menu-popover';
import {
  CardElement,
  CardNumberElement,
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from '@stripe/react-stripe-js';
import * as React from 'react';
import getStripe from '@/src/utils/stripe/get-stripejs';
import usePayments from '@/src/hooks/usePayments.hook';
import { PATH_DASHBOARD } from '@/src/routes/paths';

const stripePromise = getStripe();

const localhost =
  process.env.NODE_ENV === 'production' ? 'http://localhost:3000' : 'http://localhost:8082';
const return_url = `${localhost}/${PATH_DASHBOARD.createCampaign.launchCampaign}`;

interface Props extends DialogProps {
  open: boolean;
  onClose: VoidFunction;
  onCancel: VoidFunction;
}

export const SetupIntentCardDialog = ({ open, onClose, onCancel }: Props) => {
  const { addPaymentMethod, isLoading } = usePayments();

  const [client_secret_SetupIntent, setClient_secret_SetupIntent] = useState('');

  const _setupIntent = useCallback(async () => {
    const res = await addPaymentMethod();
    if (res?.setupIntentKey) {
      setClient_secret_SetupIntent(res?.setupIntentKey);
    }
  }, [addPaymentMethod]);

  useEffect(() => {
    if (!client_secret_SetupIntent) {
      _setupIntent(); // after that should be called confirmSetup() with client_secret_SetupIntent
    }
  }, [client_secret_SetupIntent, _setupIntent]);

  const options = {
    clientSecret: client_secret_SetupIntent,
    appearance: {},
  };

  return (
    <Dialog maxWidth="xs" onClose={onClose} open={open}>
      <DialogTitle sx={{ pb: 4 }}>Add new card</DialogTitle>
      <DialogContent sx={{ overflow: 'unset' }}>
        <Elements options={options} stripe={stripePromise}>
          <CheckoutForm onCancel={onCancel} clientSecret={client_secret_SetupIntent} />
        </Elements>
      </DialogContent>
    </Dialog>
  );
};

const CheckoutForm = ({ onCancel, clientSecret }: any) => {
  const [message, setMessage] = React.useState(null);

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

  // useEffect(() => {
  // console.log('state', state);
  // }, [state]);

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
    stripe.retrieveSetupIntent(clientSecret).then((result) => {
      if (result.error) {
        // @ts-ignore
        setMessage(result.error);
      }
    });
  }, [clientSecret, stripe]);

  const handleSubmit = async (event: any) => {
    // We don't want to let default form submission happen here,
    // which would refresh the page.
    event.preventDefault();

    if (!stripe || !elements) {
      // Stripe.js hasn't yet loaded.
      // Make sure to disable form submission until Stripe.js has loaded.
      return;
    }
    const result = await stripe.confirmSetup({ elements, confirmParams: { return_url } });
    if (result?.error) {
      // Inform the customer that there was an error.
      // console.log('error', result.error);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <PaymentElement options={{ layout: 'tabs' }} />
      <DialogButtons onCancel={onCancel} isDisabled={!stripe} />
      {/* Show any error or success messages */}
      {message && <div id="payment-message">{message}</div>}
      {/* <CreditCardDetails state={state} setState={setState} /> */}
      {/* <Stack spacing={3}> */}
      {/* <TextField fullWidth label="Name on card" /> */}
      {/* <TextField fullWidth label="Card number" /> */}
      {/* <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}> */}
      {/*   <TextField label="MM/YY" /> */}
      {/*   <TextField */}
      {/*     label="CVV" */}
      {/*     InputProps={{ */}
      {/*       endAdornment: ( */}
      {/*         <InputAdornment position="end"> */}
      {/*           <IconButton size="small" edge="end" onClick={handleOpenPopover}> */}
      {/*             <Iconify icon="eva:info-fill" /> */}
      {/*           </IconButton> */}
      {/*         </InputAdornment> */}
      {/*       ), */}
      {/*     }} */}
      {/*   /> */}
      {/* </Stack> */}
      {/* </Stack> */}
    </form>
  );
};

const DialogButtons = ({ onCancel, isDisabled }: any) => {
  return (
    <DialogActions>
      <Button color="inherit" variant="outlined" onClick={onCancel}>
        Cancel
      </Button>
      <Button disabled={isDisabled} variant="contained" type="submit">
        Add
      </Button>
    </DialogActions>
  );
};
