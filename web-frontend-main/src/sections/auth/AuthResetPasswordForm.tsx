import { useState } from 'react';
import * as Yup from 'yup';
// next
import { useRouter } from 'next/router';
// form
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
// @mui
import { LoadingButton } from '@mui/lab';
// routes
import { appLocalStorage } from '@/src/utils/localStorage';
import useAuthenticator from '@/src/hooks/useAuthenticator.hook';
import { PATH_AUTH } from '../../routes/paths';
// components
import FormProvider, { RHFTextField } from '../../components/hook-form';

// ----------------------------------------------------------------------

type FormValuesProps = {
  email: string;
};

export default function AuthResetPasswordForm({ label }: any) {
  const { push } = useRouter();
  const [pushEmailToLocalStore, setPushEmailToLocalStore] = useState<string>('');

  const onSendResetPasswordCodeSuccess = () => {
    push(PATH_AUTH.newPassword);
  };
  const { forgotPassword } = useAuthenticator({ onSendResetPasswordCodeSuccess });

  const ResetPasswordSchema = Yup.object().shape({
    email: Yup.string().required('Email is required').email('Email must be a valid email address'),
  });

  const methods = useForm<FormValuesProps>({
    resolver: yupResolver(ResetPasswordSchema),
    defaultValues: { email: appLocalStorage.getItem('email') || '' },
  });

  const {
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const onSubmit = async (data: FormValuesProps) => {
    try {
      setPushEmailToLocalStore(data.email);
      forgotPassword(data.email);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <FormProvider methods={methods} onSubmit={handleSubmit(onSubmit)}>
      <RHFTextField name="email" label={label?.fields?.emailTitle} />

      <LoadingButton
        fullWidth
        size="large"
        type="submit"
        variant="contained"
        loading={isSubmitting}
        sx={{ mt: 3 }}
      >
        {label?.fields?.buttonText}
      </LoadingButton>
    </FormProvider>
  );
}
