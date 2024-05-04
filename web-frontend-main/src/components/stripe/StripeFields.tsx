import * as React from 'react';
import {
  AuBankAccountElement,
  CardCvcElement,
  CardExpiryElement,
  CardNumberElement,
  FpxBankElement,
  IbanElement,
  IdealBankElement,
} from '@stripe/react-stripe-js';
import TextField, { TextFieldProps } from '@mui/material/TextField';
import StripeMuiInput from './StripeMuiInput';

type StripeElement =
  | typeof AuBankAccountElement
  | typeof CardCvcElement
  | typeof CardExpiryElement
  | typeof CardNumberElement
  | typeof FpxBankElement
  | typeof IbanElement
  | typeof IdealBankElement;

interface StripeTextFieldProps<T extends StripeElement>
  extends Omit<TextFieldProps, 'onChange' | 'inputComponent' | 'inputProps'> {
  inputProps?: React.ComponentProps<T>;
  labelErrorMessage?: string | null;
  onChange?: any; // React.ComponentProps<T>['onChange']
  stripeElement?: T;
}

export const TextFieldWrapper = <T extends StripeElement>(props: StripeTextFieldProps<T>) => {
  const {
    helperText,
    InputLabelProps,
    InputProps = {},
    inputProps,
    error,
    labelErrorMessage,
    stripeElement,
    ...other
  } = props;

  return (
    <TextField
      fullWidth
      size="large"
      InputLabelProps={{
        ...InputLabelProps,
        shrink: true,
      }}
      error={error}
      InputProps={{
        ...InputProps,
        inputProps: {
          ...inputProps,
          ...InputProps.inputProps,
          component: stripeElement,
        },
        inputComponent: StripeMuiInput,
      }}
      helperText={error ? labelErrorMessage : helperText}
      {...(other as any)}
    />
  );
};

export function StripeTextFieldNumber(props: StripeTextFieldProps<typeof CardNumberElement>) {
  return <TextFieldWrapper label="Card Number" stripeElement={CardNumberElement} {...props} />;
}

export function StripeTextFieldExpiry(props: StripeTextFieldProps<typeof CardExpiryElement>) {
  return <TextFieldWrapper label="Expires" stripeElement={CardExpiryElement} {...props} />;
}

export function StripeTextFieldCVC(props: StripeTextFieldProps<typeof CardCvcElement>) {
  return <TextFieldWrapper label="CVC Code" stripeElement={CardCvcElement} {...props} />;
}
