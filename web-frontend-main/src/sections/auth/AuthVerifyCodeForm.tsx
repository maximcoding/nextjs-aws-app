import { useCallback, useEffect } from 'react';
import * as Yup from 'yup';
import { useRouter } from 'next/router';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Stack, FormHelperText, Button, Typography } from '@mui/material';
import { LoadingButton } from '@mui/lab';
import useAuthenticator from '@/src/hooks/useAuthenticator.hook';
import useTimer from '@/src/hooks/useTimer';
import { appLocalStorage } from '@/src/utils/localStorage';
import { useSnackbar } from '../../components/snackbar';
import FormProvider, { RHFCodes } from '../../components/hook-form';

type FormValuesProps = {
  code1: string;
  code2: string;
  code3: string;
  code4: string;
  code5: string;
  code6: string;
};

export default function AuthVerifyCodeForm({ buttonText }: any) {
  const { push } = useRouter();

  const { enqueueSnackbar } = useSnackbar();

  const onAutoSignInSuccess = () => {
    push('terms');
    localStorage.removeItem('email');
  };

  const onAutoSignInError = () => push('register');

  const {
    confirmSignUp,
    error: authError,
    isLoading,
    resendSignUpCode,
  } = useAuthenticator({
    onAutoSignInSuccess,
    onAutoSignInError,
  });
  useEffect(() => {
    if (authError) {
      if (authError.confirmSignUp === 'confirmSignUp_errors_wrongCode') {
        enqueueSnackbar(
          'The code is incorrect, please check code correctness or request a new code',
          { variant: 'error' }
        );
      }
      if (authError.confirmSignUp === 'confirmSignUp_errors_codeExpired') {
        enqueueSnackbar('The code has expired, please request a new code and try again', {
          variant: 'error',
        });
      }
      if (authError.confirmSignUp === 'confirmSignUp_errors_operationFailed') {
        enqueueSnackbar('Confirming the account has failed, please try again', {
          variant: 'error',
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authError]);

  const email = appLocalStorage.getItem('email');
  const onVerify = useCallback(
    async (code: string) => {
      confirmSignUp(email, code);
    },
    /* eslint-disable-next-line */
    [confirmSignUp, email]
  );

  const VerifyCodeSchema = Yup.object().shape({
    code1: Yup.string().required('Code is required'),
    code2: Yup.string().required('Code is required'),
    code3: Yup.string().required('Code is required'),
    code4: Yup.string().required('Code is required'),
    code5: Yup.string().required('Code is required'),
    code6: Yup.string().required('Code is required'),
  });

  const defaultValues = {
    code1: '',
    code2: '',
    code3: '',
    code4: '',
    code5: '',
    code6: '',
  };

  const methods = useForm({
    mode: 'onChange',
    resolver: yupResolver(VerifyCodeSchema),
    defaultValues,
  });

  const {
    handleSubmit,
    formState: { isSubmitting, errors },
  } = methods;

  const onSubmit = async (data: FormValuesProps) => {
    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      onVerify(Object.values(data).join(''));
    } catch (err) {
      console.error(err);
    }
  };
  const resendTimerDuration = 60;

  const { Timer, startTimer, hasTimerFinished } = useTimer();
  const handleOnResendCode = useCallback(() => {
    resendSignUpCode(email);
    startTimer(resendTimerDuration);
  }, [resendSignUpCode, email, startTimer, resendTimerDuration]);

  useEffect(() => {
    startTimer(resendTimerDuration);
  }, [startTimer, resendTimerDuration]);

  return (
    <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
      <Stack spacing={3}>
        <RHFCodes keyName="code" inputs={['code1', 'code2', 'code3', 'code4', 'code5', 'code6']} />
        {(!!errors.code1 ||
          !!errors.code2 ||
          !!errors.code3 ||
          !!errors.code4 ||
          !!errors.code5 ||
          !!errors.code6) && (
          <FormHelperText error sx={{ px: 2 }}>
            {/* TODO contentfull */}
            Code is required
          </FormHelperText>
        )}
        <LoadingButton
          fullWidth
          size="large"
          type="submit"
          variant="contained"
          // @ts-ignore
          loading={isSubmitting || isLoading['confirmSignUp']}
          sx={{ mt: 3 }}
        >
          {buttonText}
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
