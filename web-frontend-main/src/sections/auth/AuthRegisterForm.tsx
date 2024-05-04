import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/router';
import * as Yup from 'yup';
// form
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
// @mui
import { Stack, IconButton, InputAdornment, Alert, Box } from '@mui/material';
import { LoadingButton } from '@mui/lab';
// phone-number library
import PhoneInput, { CountryData } from 'react-phone-input-2';
import 'react-phone-input-2/lib/material.css';
import useAuthenticator from '@/src/hooks/useAuthenticator.hook';
import { useSnackbar } from 'src/components/snackbar';
import Iconify from '../../components/iconify';
import FormProvider, { RHFTextField } from '../../components/hook-form';

// ----------------------------------------------------------------------

type FormValuesProps = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  afterSubmit?: string;
};

interface GeoIpLookupResponse {
  country: string;
}

export default function AuthRegisterForm({ labels, userCountryCode }: any) {
  const { push } = useRouter();
  const { enqueueSnackbar } = useSnackbar();
  const onSignUpSuccess = () => push('verify');
  const { signUp, isLoading, error: authError } = useAuthenticator({ onSignUpSuccess });
  useEffect(() => {
    if (authError) {
      if (authError.signUp === 'signUp_errors_emailTaken') {
        enqueueSnackbar('Email is used by another account, please choose different email', {
          variant: 'error',
        });
      }
      if (authError.signUp === 'signUp_errors_operationFailed') {
        enqueueSnackbar('Sign Up process has failed, please try again', { variant: 'error' });
      }
      if (authError.signUp === 'signUp_errors_invalidPassword') {
        enqueueSnackbar(
          'The provided password is incorrect, please put a new password and try again',
          { variant: 'error' }
        );
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authError]);
  const [showPassword, setShowPassword] = useState(false);

  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [phonePrefix, setPhonePrefix] = useState('');
  const [countryCode, setCountryCode] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [userCountry, setUserCountry] = useState<GeoIpLookupResponse | undefined>(undefined);

  const RegisterSchema = Yup.object().shape({
    firstName: Yup.string().required('First name required'),
    lastName: Yup.string().required('Last name required'),
    email: Yup.string().required('Email is required').email('Email must be a valid email address'),
    password: Yup.string()
      .required('Password is required')
      .test(
        'password',
        'Password must have at least 8 characters, 1 capital letter, 1 small letter, and 1 number',
        (value) => {
          if (!value) return false; // Return false if the value is empty

          const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{8,}$/;
          return passwordRegex.test(value);
        }
      ),
  });

  const defaultValues = {
    firstName: '',
    lastName: '',
    email: '',
    password: '',
  };

  const methods = useForm<FormValuesProps>({
    resolver: yupResolver(RegisterSchema),
    defaultValues,
  });

  const {
    reset,
    setError,
    handleSubmit,
    formState: { errors },
  } = methods;

  const onSubmit = useCallback(
    async (data: FormValuesProps) => {
      try {
        await signUp({
          email: data.email,
          firstName: data.firstName,
          lastName: data.lastName,
          password: data.password,
          phoneNumber,
          phonePrefix,
          countryCode: countryCode?.toUpperCase(),
        });
      } catch (err) {
        /* eslint-disable-next-line */
        console.error(err);
        reset();
        setError('afterSubmit', {
          ...err,
          message: err.message || err,
        });
      }
    },
    [signUp, reset, setError, phoneNumber, phonePrefix, countryCode]
  );

  useEffect(() => {
    const fetchIpInfo = async () => {
      try {
        const response = await fetch('https://api.country.is/');
        const data = await response.json();
        setUserCountry(data);
      } catch (error) {
        console.error('Error fetching IP information:', error);
      }
    };

    fetchIpInfo();
  }, []);

  return (
    <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
      <Stack spacing={2.5}>
        {!!errors.afterSubmit && <Alert severity="error">{errors.afterSubmit.message}</Alert>}

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <RHFTextField name="firstName" label={labels?.fields?.registerFormFirstNameTitle} />
          <RHFTextField name="lastName" label={labels?.fields?.registerFormLastNameTitle} />
        </Stack>

        <RHFTextField name="email" label={labels?.fields?.registerFormEmailTitle} />

        <PhoneInput
          country={userCountry?.country?.toLowerCase() || 'us'}
          inputStyle={{
            width: '100%',
            boxShadow: 'unset',
            borderColor: errorMessage ? '#ff5630' : '#dce0e4',
            color: errorMessage ? '#ff5630' : 'black',
          }}
          enableAreaCodes
          onChange={(value: string, country: CountryData) => {
            setPhoneNumber(`+${value}`);
            setPhonePrefix(`+${country?.dialCode}`);
            setCountryCode(country?.countryCode);
            setErrorMessage(value ? '' : 'Please enter a phone number');
          }}
          value={phoneNumber}
        />

        {errorMessage && (
          <Box sx={{ color: errorMessage ? '#ff5630' : 'black' }}>{errorMessage}</Box>
        )}
        <RHFTextField
          name="password"
          label={labels?.fields?.registerFormPasswordTitle}
          type={showPassword ? 'text' : 'password'}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                  <Iconify icon={showPassword ? 'eva:eye-fill' : 'eva:eye-off-fill'} />
                </IconButton>
              </InputAdornment>
            ),
          }}
        />
        <LoadingButton
          disabled={!phoneNumber}
          fullWidth
          color="inherit"
          size="large"
          type="submit"
          variant="contained"
          loading={isLoading.signUp}
          sx={{
            bgcolor: 'primary.main',
            color: (theme) => (theme.palette.mode === 'light' ? 'common.white' : 'grey.800'),
            '&:hover': {
              bgcolor: 'primary.main',
              color: (theme) => (theme.palette.mode === 'light' ? 'common.white' : 'grey.800'),
            },
          }}
        >
          Create account
        </LoadingButton>
      </Stack>
    </FormProvider>
  );
}
