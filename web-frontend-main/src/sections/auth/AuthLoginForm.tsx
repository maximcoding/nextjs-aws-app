import { useEffect, useState } from 'react';
import * as Yup from 'yup';
import NextLink from 'next/link';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Link, Stack, Alert, IconButton, InputAdornment } from '@mui/material';
import { LoadingButton } from '@mui/lab';
import { useSnackbar } from 'src/components/snackbar';
import useAuthenticator from '@/src/hooks/useAuthenticator.hook';
import { useRouter } from 'next/router';
import { PATH_AUTH, PATH_DASHBOARD } from '../../routes/paths';
import Iconify from '../../components/iconify';
import FormProvider, { RHFTextField } from '../../components/hook-form';

type FormValuesProps = {
  email: string;
  password: string;
  afterSubmit?: string;
};

export default function AuthLoginForm({ labels }: any) {
  const { enqueueSnackbar } = useSnackbar();
  const router = useRouter();
  // TODO remove
  const onSignInSuccess = () => {
    if (process.env.NEXT_PUBLIC_APP_ENV === 'production') {
      router.push('/dashboard/app');
    } else {
      router.push('/dashboard/app');
    }
  };

  const { signIn, error: authError } = useAuthenticator({ onSignInSuccess });

  useEffect(() => {
    if (authError) {
      if (authError.signIn === 'signIn_errors_invalidCredentials') {
        enqueueSnackbar('Your credentials are incorrect, please try again', { variant: 'error' });
      }
      if (authError.signIn === 'signIn_errors_operationFailed') {
        enqueueSnackbar('Sign In process has failed, please try again', { variant: 'error' });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authError]);

  const [showPassword, setShowPassword] = useState(false);

  const LoginSchema = Yup.object().shape({
    email: Yup.string().required('Email is required').email('Email must be a valid email address'),
    password: Yup.string().required('Password is required'),
  });

  const methods = useForm<FormValuesProps>({
    resolver: yupResolver(LoginSchema),
  });

  const {
    reset,
    setError,
    handleSubmit,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = methods;

  const onSubmit = async (data: FormValuesProps) => {
    try {
      await signIn(data.email, data.password);
    } catch (err) {
      /* eslint-disable-next-line */
      console.error('_signIn error', err);
      reset();
      setError('afterSubmit', {
        ...err,
        message: err.message || err,
      });
    }
    return null;
  };

  return (
    <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
      <Stack spacing={3}>
        {!!errors.afterSubmit && <Alert severity="error">{errors.afterSubmit.message}</Alert>}

        <RHFTextField name="email" label={labels?.fields?.loginFormEmailFieldTitle} />

        <RHFTextField
          name="password"
          label={labels?.fields?.loginFormPasswordFieldTitle}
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
      </Stack>

      <Stack alignItems="flex-end" sx={{ my: 2 }}>
        <Link
          component={NextLink}
          href={PATH_AUTH.resetPassword}
          variant="body2"
          color="inherit"
          underline="always"
          prefetch={false}
        >
          Forgot password?
        </Link>
      </Stack>

      <LoadingButton
        fullWidth
        color="primary"
        size="large"
        type="submit"
        variant="contained"
        // @ts-ignore
        loading={isSubmitting}
        sx={{
          bgcolor: 'primary',
          color: (theme) => (theme.palette.mode === 'light' ? 'common.white' : 'grey.800'),
          '&:hover': {
            bgcolor: 'primary.dark',
            color: (theme) => (theme.palette.mode === 'light' ? 'common.white' : 'grey.800'),
          },
        }}
      >
        Login
      </LoadingButton>
    </FormProvider>
  );
}
