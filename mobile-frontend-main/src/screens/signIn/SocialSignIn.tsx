import React from 'react';
import { Image, StyleSheet, View } from 'react-native';

import SocialSignInButton from './SocialSignInButton';

interface SocialSignInProps {
  signInWithGoogle: () => void;
  signInWithFacebook: () => void;
}

const SocialSignIn = ({
  signInWithFacebook,
  signInWithGoogle,
}: SocialSignInProps) => {
  return (
    <View style={styles.socialSignInButtons}>
      <SocialSignInButton
        testID="signIn_loginWithFacebook"
        onPress={signInWithFacebook}
      >
        <Image source={require('../../images/facebook-login.png')} />
      </SocialSignInButton>
      <SocialSignInButton
        testID="signIn_loginWithGoogle"
        onPress={signInWithGoogle}
      >
        <Image source={require('../../images/google-login.png')} />
      </SocialSignInButton>
    </View>
  );
};

const styles = StyleSheet.create({
  socialSignInButtons: {
    flexDirection: 'row',
  },
});

export default SocialSignIn;
