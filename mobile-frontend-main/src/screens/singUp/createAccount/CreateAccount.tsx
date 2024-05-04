import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigation } from '@react-navigation/native';
import React, { useCallback, useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Keyboard, Pressable, StyleSheet, Text } from 'react-native';

import getSchema from '../../../schemas/signUpSchema';
import Button from '../../../shared/components/button/Button';
import Input, { InputType } from '../../../shared/components/input/Input';
import KeyboardAwareScrollViewWrapper from '../../../shared/components/keyboardAwareScrollViewWrapper';
import PhoneInput from '../../../shared/components/phoneInput/PhoneInput';
import { useTranslation } from '../../../shared/context/TranslationContext';
import useAsyncStorage from '../../../shared/hooks/useAsyncStorage.hook';
import useAuthenticator from '../../../shared/hooks/useAuthenticator.hook';
import {
  signUpErrorTextColor,
  signUpHeaderTextColor,
} from '../../../styles/colors';
import { appHorizontalPadding } from '../../../styles/constants';
import { SIGN_IN_KEY } from '../../../types/asyncStorage';
import { SignUpStackNavigation } from '../../../types/navigation';
import analyticsProvider from '../../../utils/analyticsProvider';
import withSafeAreaView from '../../../utils/withSafeAreaView';
import { useSignUp } from '../SignUpContext';

type FormData = {
  firstName: string;
  lastName: string;
  phone: {
    number: string;
    prefix: string;
    countryCode: string;
  };
  email: string;
  password: string;
};

const defaultValues = {
  firstName: '',
  lastName: '',
  phone: {
    number: '',
    prefix: '+1',
    countryCode: 'US',
  },
  email: '',
  password: '',
};

const CreateAccount = () => {
  const { setEmail } = useSignUp();
  const { translate } = useTranslation();
  const { navigate } = useNavigation<SignUpStackNavigation>();

  const { setItem } = useAsyncStorage<boolean>(SIGN_IN_KEY);

  const onSignUpSuccess = useCallback(() => {
    navigate('VerifyAccount');
    setItem(true);
  }, [navigate, setItem]);

  const {
    signUp,
    isLoading: isAuthLoading,
    error: authError,
  } = useAuthenticator({
    onSignUpSuccess,
  });

  useEffect(() => {
    const prepare = async () => {
      await analyticsProvider.screenView('SignUp');
    };

    prepare();
  }, []);

  const schema = getSchema({
    nameEmpty: translate('validation_nameEmpty'),
    phoneInvalidFormat: translate('validation_phoneInvalidFormat'),
    emailEmpty: translate('validation_emailEmpty'),
    emailInvalidFormat: translate('validation_emailInvalidFormat'),
    passwordEmpty: translate('validation_passwordEmpty'),
    passwordInvalidFormat: translate('validation_passwordInvalidFormat'),
  });

  const {
    control,
    formState: { errors, isValid },
    handleSubmit,
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    mode: 'onBlur',
    defaultValues,
  });

  const onSubmit = useCallback(
    async (value: FormData) => {
      setEmail(value.email);
      await signUp({
        email: value.email,
        password: value.password,
        phoneNumber: `${value.phone.prefix}${value.phone.number}`,
        phonePrefix: value.phone.prefix,
        firstName: value.firstName,
        lastName: value.lastName,
        countryCode: value.phone.countryCode,
      });
    },
    [signUp, setEmail]
  );

  return (
    <Pressable style={styles.main} onPress={Keyboard.dismiss}>
      <Text style={styles.header}>{translate('createAccount_text')}</Text>

      <KeyboardAwareScrollViewWrapper>
        <Controller
          control={control}
          name="firstName"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              value={value}
              onChange={onChange}
              onBlur={onBlur}
              error={errors.firstName?.message}
              placeholder={translate('createAccount_firstNameInputPlaceholder')}
              showEndEditingMark
            />
          )}
        />

        <Controller
          control={control}
          name="lastName"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              value={value}
              onChange={onChange}
              onBlur={onBlur}
              error={errors.lastName?.message}
              placeholder={translate('createAccount_lastNameInputPlaceholder')}
              showEndEditingMark
            />
          )}
        />

        <Controller
          control={control}
          name="phone"
          render={({ field: { onChange, onBlur, value } }) => (
            <PhoneInput
              phoneNumber={value.number}
              phonePrefix={value.prefix}
              countryCode={value.countryCode}
              onChange={onChange}
              onBlur={onBlur}
              error={errors.phone?.message}
              placeholder={translate('createAccount_phoneInputPlaceholder')}
              showEndEditingMark
            />
          )}
        />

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
              showEndEditingMark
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
              showPasswordPreview
              showEndEditingMark
              passwordVisible
              hint={translate('createAccount_passwordInputHint')}
            />
          )}
        />

        {authError.signUp && (
          <Text style={styles.error}>{translate(authError.signUp)}</Text>
        )}
      </KeyboardAwareScrollViewWrapper>

      <Button
        style={styles.button}
        title={translate('createAccount_buttonText')}
        onPress={handleSubmit(onSubmit)}
        isLoading={isAuthLoading.signUp}
        disabled={!isValid}
        floating
      />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  main: {
    flex: 1,
    paddingHorizontal: appHorizontalPadding,
  },
  header: {
    marginVertical: 20,
    fontSize: 12,
    textAlign: 'center',
    color: signUpHeaderTextColor,
    fontFamily: 'Poppins-Light',
  },
  error: {
    paddingLeft: 10,
    color: signUpErrorTextColor,
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
  },
  button: {
    bottom: 10,
  },
});

export default withSafeAreaView(CreateAccount);
