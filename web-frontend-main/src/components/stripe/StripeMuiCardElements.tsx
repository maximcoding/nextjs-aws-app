import { Stack } from '@mui/material';
import * as React from 'react';
import {
  StripeTextFieldCVC,
  StripeTextFieldExpiry,
  StripeTextFieldNumber,
} from '@/src/components/stripe/StripeFields';

export const StripeMuiCardElements = ({ state, setState, children }: any) => {
  const onElementChange =
    (field: any, errorField: any) =>
    // @ts-ignore
    ({ complete, error = { message: null } }) => {
      setState({ ...state, [field]: complete, [errorField]: error.message });
    };

  const { cardNumberError, expiredError, cvcError } = state;

  return (
    <Stack spacing={2}>
      <StripeTextFieldNumber
        error={Boolean(cardNumberError)}
        labelErrorMessage={cardNumberError}
        onChange={onElementChange('cardNumberComplete', 'cardNumberError')}
      />
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        {/*   CVV CARD */}
        <StripeTextFieldCVC
          error={Boolean(cvcError)}
          labelErrorMessage={cvcError}
          onChange={onElementChange('cvcComplete', 'cvcError')}
        />
        <StripeTextFieldExpiry
          error={Boolean(expiredError)}
          labelErrorMessage={expiredError}
          onChange={onElementChange('expiredComplete', 'expiredError')}
        />
      </Stack>
      <Stack>{children}</Stack>
      {/* <pre>{JSON.stringify(state, null, 2)}</pre> */}
    </Stack>
  );
};
