import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigation } from '@react-navigation/native';
import React, { useCallback, useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, Text, View } from 'react-native';

import { getEmailSchema } from '../../../schemas/resetPasswordSchema';
import Button from '../../../shared/components/button/Button';
import Input, { InputType } from '../../../shared/components/input/Input';
import withKeyboardDismisser from '../../../shared/components/withKeyboardDismisser/withKeyboardDismisser';
import { useTranslation } from '../../../shared/context/TranslationContext';
import useAuthenticator from '../../../shared/hooks/useAuthenticator.hook';
import { sendResetPasswordCodeTextColor } from '../../../styles/colors';
import { ResetPasswordStackNavigation } from '../../../types/navigation';
import analyticsProvider from '../../../utils/analyticsProvider';
import withSafeAreaView from '../../../utils/withSafeAreaView';
import { useResetPassword } from '../ResetPasswordContext';

type FormData = {
  email: string;
};

const SendResetPasswordCode = () => {
  const { translate } = useTranslation();
  const resetPassword = useResetPassword();
  const { navigate } = useNavigation<ResetPasswordStackNavigation>();

  const onSendResetPasswordCodeSuccess = useCallback(
    () => navigate('ResetPasswordVerifyCode'),
    [navigate]
  );

  const { forgotPassword, isLoading: isAuthLoading } = useAuthenticator({
    onSendResetPasswordCodeSuccess,
  });

  const schema = getEmailSchema({
    emailEmpty: translate('validation_emailEmpty'),
    emailInvalidFormat: translate('validation_emailInvalidFormat'),
  });

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    mode: 'onBlur',
    defaultValues: {
      email: resetPassword.email || '',
    },
  });

  const onSubmit = useCallback(
    (values: FormData) => {
      resetPassword.setEmail(values.email);
      return forgotPassword(values.email);
    },
    [forgotPassword, resetPassword]
  );

  useEffect(() => {
    const prepare = async () => {
      await analyticsProvider.screenView('ResetPasswordSendCode');
    };

    prepare();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.text}>{translate('sendResetPasswordCode_text')}</Text>
      <Controller
        control={control}
        name="email"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            placeholder={translate('sendResetPasswordCode_email')}
            type={InputType.Email}
            error={errors.email?.message}
            style={styles.input}
            testID="resetPassword_email"
          />
        )}
      />
      <Button
        onPress={handleSubmit(onSubmit)}
        title={translate('sendResetPasswordCode_sendCode')}
        isLoading={isAuthLoading.forgotPassword}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingBottom: 20,
  },
  text: {
    fontSize: 12,
    fontFamily: 'Poppins-Light',
    color: sendResetPasswordCodeTextColor,
    textAlign: 'center',
    paddingBottom: 20,
  },
  input: {
    marginBottom: 60,
  },
});

export default withKeyboardDismisser(withSafeAreaView(SendResetPasswordCode));
