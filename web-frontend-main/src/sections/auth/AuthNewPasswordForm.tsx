import { useCallback, useEffect, useState } from 'react';
import * as Yup from 'yup';
// next
import { useRouter } from 'next/router';
// form
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
// @mui
import {
  Stack,
  IconButton,
  InputAdornment,
  FormHelperText,
  Typography,
  Button,
} from '@mui/material';
import { LoadingButton } from '@mui/lab';
// routes
import { appLocalStorage } from '@/src/utils/localStorage';
import useTimer from '@/src/hooks/useTimer';
import useAuthenticator from '@/src/hooks/useAuthenticator.hook';
import { PATH_DASHBOARD } from '../../routes/paths';
// components
import Iconify from '../../components/iconify';
import { useSnackbar } from '../../components/snackbar';
import FormProvider, { RHFTextField, RHFCodes } from '../../components/hook-form';

// ----------------------------------------------------------------------

type FormValuesProps = {
  code1: string;
  code2: string;
  code3: string;
  code4: string;
  code5: string;
  code6: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export default function AuthNewPasswordForm({ labels }: any) {
  const { push } = useRouter();

  const { enqueueSnackbar } = useSnackbar();
  const onResetPasswordCodeError = () => {};

  const onResetPasswordSuccess = () => {
    sessionStorage.removeItem('email');
    enqueueSnackbar('Change password success!');
  };

  const {
    confirmForgotPassword,
    isLoading: isAuthLoading,
    resendSignUpCode,
  } = useAuthenticator({
    onResetPasswordCodeError,
    onResetPasswordSuccess,
  });
  const [showPassword, setShowPassword] = useState(false);

  const emailRecovery: any = typeof window !== 'undefined' ? sessionStorage.getItem('email') : '';
  const email = appLocalStorage.getItem('email');
  const VerifyCodeSchema = Yup.object().shape({
    code1: Yup.string().required('Code is required'),
    code2: Yup.string().required('Code is required'),
    code3: Yup.string().required('Code is required'),
    code4: Yup.string().required('Code is required'),
    code5: Yup.string().required('Code is required'),
    code6: Yup.string().required('Code is required'),
    email: Yup.string().required('Email is required').email('Email must be a valid email address'),
    password: Yup.string()
      .min(6, 'Password must be at least 6 characters')
      .required('Password is required'),
    confirmPassword: Yup.string()
      .required('Confirm password is required')
      .oneOf([Yup.ref('password')], 'Passwords must match'),
  });

  const defaultValues = {
    code1: '',
    code2: '',
    code3: '',
    code4: '',
    code5: '',
    code6: '',
    email: emailRecovery || '',
    password: '',
    confirmPassword: '',
  };

  const methods = useForm({
    mode: 'onChange',
    resolver: yupResolver(VerifyCodeSchema),
    defaultValues,
  });

  const {
    handleSubmit,
    formState: { errors },
  } = methods;

  const onSubmit = async (data: FormValuesProps) => {
    try {
      await new Promise((resolve) => setTimeout(resolve, 500));

      confirmForgotPassword(
        data.email,
        `${data.code1}${data.code2}${data.code3}${data.code4}${data.code5}${data.code6}`,
        data.password
      );

      push(PATH_DASHBOARD.root);
    } catch (error) {
      console.error(error);
    }
  };

  const resendTimerDuration = 60;

  const { Timer, startTimer, hasTimerFinished } = useTimer();

  const handleOnResendCode = useCallback(() => {
    alert(emailRecovery);
    resendSignUpCode(emailRecovery);
    startTimer(resendTimerDuration);
  }, [resendSignUpCode, emailRecovery, startTimer, resendTimerDuration]);

  useEffect(() => {
    startTimer(resendTimerDuration);
  }, [startTimer, resendTimerDuration]);

  return (
    <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
      <Stack spacing={3}>
        <RHFTextField
          name="email"
          label={labels?.fields?.emailLabel}
          value={emailRecovery || ''}
          disabled={!emailRecovery}
          InputLabelProps={{ shrink: true }}
        />

        <RHFCodes keyName="code" inputs={['code1', 'code2', 'code3', 'code4', 'code5', 'code6']} />

        {(!!errors.code1 ||
          !!errors.code2 ||
          !!errors.code3 ||
          !!errors.code4 ||
          !!errors.code5 ||
          !!errors.code6) && (
          <FormHelperText error sx={{ px: 2 }}>
            Code is required
          </FormHelperText>
        )}

        <RHFTextField
          name="password"
          label={labels?.fields?.passwordLabel}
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

        <RHFTextField
          name="confirmPassword"
          label={labels?.fields?.newPasswordLabel}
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
          fullWidth
          size="large"
          type="submit"
          variant="contained"
          loading={isAuthLoading.confirmForgotPassword}
          sx={{ mt: 3 }}
        >
          {labels?.fields?.buttonText}
        </LoadingButton>
        <Typography variant="body2" sx={{ my: 3 }}>
          Don’t have a code?
          <Button variant="text" onClick={handleOnResendCode} disabled={!hasTimerFinished}>
            Resend code {Timer()}
          </Button>
        </Typography>
      </Stack>
    </FormProvider>
  );
}
