import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigation } from '@react-navigation/native';
import React, { useCallback, useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, Text, View } from 'react-native';

import getSchema from '../../schemas/signInSchema';
import Button, { ButtonType } from '../../shared/components/button/Button';
import Input, { InputType } from '../../shared/components/input/Input';
import Link from '../../shared/components/link/Link';
import { useTranslation } from '../../shared/context/TranslationContext';
import { appTextColor, signInErrorTextColor } from '../../styles/colors';
import { RootStackNavigation } from '../../types/navigation';
import { TranslationId } from '../../types/translations';

type FormData = {
  email: string;
  password: string;
};

interface SignInFormProps {
  style?: Record<string, string | number>;
  signIn: (email: string, password: string) => Promise<void>;
  authError?: TranslationId | null;
  isLoading?: boolean;
}

const SignInForm = ({
  style,
  signIn,
  authError,
  isLoading,
}: SignInFormProps) => {
  const { translate } = useTranslation();

  const { navigate } = useNavigation<RootStackNavigation>();

  const schema = getSchema({
    emailInvalidFormat: translate('validation_emailInvalidFormat'),
    emailEmpty: translate('validation_emailEmpty'),
    passwordEmpty: translate('validation_passwordEmpty'),
  });

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitSuccessful },
    reset,
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  useEffect(() => {
    if (isSubmitSuccessful) {
      reset({ email: '', password: '' });
    }
  }, [isSubmitSuccessful, reset]);

  const onSubmit = useCallback(
    (values: FormData) => signIn(values.email, values.password),
    [signIn]
  );

  const redirectToSignUp = useCallback(() => navigate('SignUp'), [navigate]);

  return (
    <View style={[styles.container, style]}>
      <View>
        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              value={value}
              onChange={onChange}
              onBlur={onBlur}
              placeholder={translate('email')}
              type={InputType.Email}
              error={errors.email?.message}
              testID="signIn_email"
              disabled={isLoading}
            />
          )}
        />
        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              value={value}
              onChange={onChange}
              onBlur={onBlur}
              placeholder={translate('password')}
              type={InputType.Password}
              error={errors.password?.message}
              testID="signIn_password"
              disabled={isLoading}
              showPasswordPreview
            />
          )}
        />
        {authError && (
          <Text style={styles.errorMessage}>{translate(authError)}</Text>
        )}

        <View style={styles.resetPassword}>
          <Text style={styles.resetPasswordText}>
            {translate('singIn_forgotPasswordText')}{' '}
          </Text>
          <Link
            text={translate('singIn_resetPassword')}
            onPress={() => navigate('ResetPassword')}
          />
        </View>
      </View>

      <View>
        <Button
          onPress={handleSubmit(onSubmit)}
          title={translate('singIn_loginButton')}
          style={styles.button}
          isLoading={isLoading}
        />
        <Button
          type={ButtonType.Secondary}
          onPress={redirectToSignUp}
          title={translate('singIn_signUp')}
          style={styles.button}
          disabled={isLoading}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    justifyContent: 'space-around',
  },
  errorMessage: {
    color: signInErrorTextColor,
    paddingBottom: 10,
    paddingLeft: 10,
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
  },
  resetPassword: {
    flexDirection: 'row',
    alignItems: 'center',
    alignContent: 'center',
    paddingLeft: 10,
    marginBottom: 40,
  },
  resetPasswordText: {
    fontSize: 12,
    fontFamily: 'Poppins-Light',
    color: appTextColor,
  },
  button: {
    marginBottom: 10,
  },
});

export default SignInForm;
