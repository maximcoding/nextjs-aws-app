import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigation } from '@react-navigation/native';
import React, { useCallback, useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, Text, View } from 'react-native';

import { getPasswordSchema } from '../../../schemas/resetPasswordSchema';
import Button from '../../../shared/components/button/Button';
import Input, { InputType } from '../../../shared/components/input/Input';
import withKeyboardDismisser from '../../../shared/components/withKeyboardDismisser/withKeyboardDismisser';
import { useTranslation } from '../../../shared/context/TranslationContext';
import useAuthenticator from '../../../shared/hooks/useAuthenticator.hook';
import {
  changeResetPasswordErrorTextColor,
  changeResetPasswordRequirementsTextColor,
  changeResetPasswordTextColor,
} from '../../../styles/colors';
import { CompositedStackNavigation } from '../../../types/navigation';
import { TranslationId } from '../../../types/translations';
import analyticsProvider from '../../../utils/analyticsProvider';
import withSafeAreaView from '../../../utils/withSafeAreaView';
import { useResetPassword } from '../ResetPasswordContext';

type FormData = {
  password: string;
};

const ChangeResetPassword = () => {
  const { translate } = useTranslation();
  const { email, otp, setErrorMessage } = useResetPassword();
  const { navigate } = useNavigation<CompositedStackNavigation>();

  const onResetPasswordCodeError = useCallback(
    (errorMessage: TranslationId) => {
      setErrorMessage(errorMessage);
      navigate('ResetPasswordVerifyCode');
    },
    [navigate, setErrorMessage]
  );

  const onResetPasswordSuccess = useCallback(
    () => navigate('SignIn'),
    [navigate]
  );

  const {
    confirmForgotPassword,
    isLoading: isAuthLoading,
    error: authError,
  } = useAuthenticator({
    onResetPasswordCodeError,
    onResetPasswordSuccess,
  });

  const schema = getPasswordSchema({
    passwordEmpty: translate('validation_passwordEmpty'),
  });

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    mode: 'onBlur',
    defaultValues: {
      password: '',
    },
  });

  const onSubmit = useCallback(
    (values: FormData) =>
      email && otp && confirmForgotPassword(email, otp, values.password),
    [email, otp, confirmForgotPassword]
  );

  useEffect(() => {
    const prepare = async () => {
      await analyticsProvider.screenView('ResetPassword');
    };

    prepare();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.text}>{translate('changeResetPassword_text')}</Text>

      <Text style={styles.passwordRequirements}>
        {translate('changeResetPassword_passwordRequirements')}
      </Text>

      <View style={styles.inputContainer}>
        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              value={value}
              onChange={onChange}
              onBlur={onBlur}
              placeholder={translate(
                'changeResetPassword_newPasswordPlaceholder'
              )}
              type={InputType.Password}
              error={errors.password?.message}
              showPasswordPreview
              testID="resetPassword_password"
              passwordVisible
            />
          )}
        />

        {authError.confirmForgotPassword && (
          <Text style={styles.error}>
            {translate(authError.confirmForgotPassword)}
          </Text>
        )}
      </View>

      <Button
        onPress={handleSubmit(onSubmit)}
        title={translate('changeResetPassword_button')}
        isLoading={isAuthLoading.confirmForgotPassword}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingBottom: 20,
    width: '100%',
  },
  text: {
    fontSize: 12,
    fontFamily: 'Poppins-Light',
    color: changeResetPasswordTextColor,
    textAlign: 'center',
    paddingBottom: 20,
  },
  passwordRequirements: {
    fontSize: 10,
    fontFamily: 'Poppins-Light',
    textAlign: 'center',
    paddingBottom: 5,
    color: changeResetPasswordRequirementsTextColor,
  },
  inputContainer: {
    paddingBottom: 60,
  },
  error: {
    color: changeResetPasswordErrorTextColor,
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    paddingLeft: 10,
  },
});

export default withKeyboardDismisser(withSafeAreaView(ChangeResetPassword));
