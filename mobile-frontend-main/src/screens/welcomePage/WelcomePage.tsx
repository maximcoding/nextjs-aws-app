import { useNavigation } from '@react-navigation/native';
import React from 'react';
import {
  Linking,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import OpenInNewIcon from '../../images/open-in-new.svg';
import LoginLogo from '../../images/rulrr-login-logo-white.svg';
import Button from '../../shared/components/button/Button';
import Link from '../../shared/components/link/Link';
import withKeyboardDismisser from '../../shared/components/withKeyboardDismisser/withKeyboardDismisser';
import { useTranslation } from '../../shared/context/TranslationContext';
import {
  appTextColor,
  MAIN_BLUE,
  welcomePageText,
  welcomePageVideoBackground,
  welcomePageVideoBorder,
  welcomePageVideoText,
} from '../../styles/colors';
import { RootStackNavigation } from '../../types/navigation';
import withSafeAreaView from '../../utils/withSafeAreaView';

const CIRCLE_POSITION_FACTOR = -0.45;

const WelcomPage = () => {
  const { translate } = useTranslation();
  const { navigate } = useNavigation<RootStackNavigation>();
  const { width, height } = useWindowDimensions();

  const circleRadius = Math.min(width, height);

  const navigateToSignUp = () => navigate('SignUp');
  const navigateToSignIn = () => navigate('SignIn');
  const openYoutube = () => Linking.openURL(translate('welcomePage_youtube'));

  return (
    <View style={styles.container}>
      <Svg
        width={width}
        height={height}
        style={[styles.circle, { top: CIRCLE_POSITION_FACTOR * height }]}
      >
        <Circle
          cx={width / 2}
          cy={height / 2}
          r={circleRadius}
          fill={MAIN_BLUE}
        />
      </Svg>
      <View style={styles.top}>
        <View style={styles.logo}>
          <LoginLogo />
        </View>
        <Text style={styles.title}>{translate('welcomePage_title')}</Text>
        <Text style={styles.text}>{translate('welcomePage_text')}</Text>
      </View>
      <View style={styles.bot}>
        <View style={styles.resetPassword}>
          <View style={styles.resetPasswordRow}>
            <Text style={styles.resetPasswordText}>
              {translate('welcomePage_signUp')}{' '}
            </Text>
            <Link
              text={translate('singIn_resetPassword')}
              onPress={navigateToSignIn}
            />
          </View>
        </View>
        <Button
          title={translate('welcomePage_watchVideoBtn')}
          onPress={openYoutube}
          style={styles.videoBtn}
          textStyles={styles.videoTxt}
          endIcon={<OpenInNewIcon fill={MAIN_BLUE} />}
        />
        <Button
          title={translate('welcomePage_createAccountBtn')}
          onPress={navigateToSignUp}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
    display: 'flex',
  },
  circle: {
    position: 'absolute',

    zIndex: -1,
  },
  top: {
    flex: 1,
  },
  bot: {
    flex: 1,
    flexDirection: 'column-reverse',
    paddingHorizontal: 20,
  },
  logo: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 70,
    marginBottom: 25,
  },
  title: {
    color: welcomePageText,
    fontSize: 41,
    fontFamily: 'Poppins-SemiBold',
    textAlign: 'center',
    marginBottom: 25,
  },
  text: {
    paddingHorizontal: 20,
    textAlign: 'center',
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
    color: welcomePageText,
  },
  videoBtn: {
    backgroundColor: welcomePageVideoBackground,
    borderColor: welcomePageVideoBorder,
    borderStyle: 'solid',
    borderWidth: 2,
    marginTop: 10,
    marginBottom: 10,
  },
  videoTxt: {
    color: welcomePageVideoText,
  },
  resetPassword: {
    display: 'flex',
    alignItems: 'center',
    alignContent: 'center',
    marginBottom: 40,
  },
  resetPasswordText: {
    fontSize: 12,
    fontFamily: 'Poppins-Light',
    color: appTextColor,
    textAlign: 'center',
  },
  resetPasswordRow: {
    flexDirection: 'row',
    gap: 2,
  },
});

export default withKeyboardDismisser(withSafeAreaView(WelcomPage));
