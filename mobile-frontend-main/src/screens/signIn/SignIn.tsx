import { useNavigation } from '@react-navigation/native';
import React, { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import LoginLogo from '../../images/rulrr-login-logo.svg';
import withKeyboardDismisser from '../../shared/components/withKeyboardDismisser/withKeyboardDismisser';
import { useTranslation } from '../../shared/context/TranslationContext';
import useAsyncStorage from '../../shared/hooks/useAsyncStorage.hook';
import useAuthenticator from '../../shared/hooks/useAuthenticator.hook';
import useCustomBackButton from '../../shared/hooks/useCustomBackButton.hook';
import { appBackgroundColor, appTextColor } from '../../styles/colors';
import { SIGN_IN_KEY } from '../../types/asyncStorage';
import { RootStackNavigation } from '../../types/navigation';
import withSafeAreaView from '../../utils/withSafeAreaView';
import SignInForm from './SignInForm';

const SignIn = () => {
  const { translate } = useTranslation();
  const { navigate } = useNavigation<RootStackNavigation>();

  useCustomBackButton({ exitOnBack: true });

  const { setItem } = useAsyncStorage<boolean>(SIGN_IN_KEY);

  const onSignInSuccess = useCallback(() => {
    navigate('Dashboard');
    setItem(true);
  }, [navigate, setItem]);

  const onSignInNotVerifiedAccount = useCallback(
    (email: string) => navigate('SignUp', { redirectToVerify: true, email }),
    [navigate]
  );

  const {
    signIn,
    error: authError,
    isLoading: isAuthLoading,
  } = useAuthenticator({
    onSignInSuccess,
    onSignInNotVerifiedAccount,
  });

  return (
    <View style={styles.container}>
      <View style={styles.logoContainer}>
        <View style={styles.logo}>
          <LoginLogo />
        </View>
        <Text style={styles.logoText}>{translate('singIn_header')}</Text>
      </View>

      <SignInForm
        signIn={signIn}
        authError={authError.signIn}
        isLoading={isAuthLoading.signIn}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appBackgroundColor,
    paddingHorizontal: 24,
    paddingTop: 100,
  },
  logoContainer: {
    marginBottom: 80,
    alignItems: 'center',
  },
  logo: {
    marginBottom: 17,
  },
  logoText: {
    color: appTextColor,
    fontSize: 12,
    fontFamily: 'Montserrat-Regular',
  },
  socialSignInText: {
    paddingBottom: 20,
    fontSize: 12,
    color: appTextColor,
    fontFamily: 'Poppins-Light',
  },
});

export default withKeyboardDismisser(withSafeAreaView(SignIn));
