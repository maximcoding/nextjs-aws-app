import React from 'react';
import { Platform, SafeAreaView, StyleSheet } from 'react-native';

import { appBackgroundColor } from '../styles/colors';

const withSafeAreaView =
  <T,>(Component: React.ComponentType<T>) =>
  (props: T & Record<string, unknown>) =>
    (
      <SafeAreaView style={styles.safeArea}>
        <Component {...props} />
      </SafeAreaView>
    );

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingBottom: Platform.OS === 'android' ? 10 : 0,
    backgroundColor: appBackgroundColor,
  },
});

export default withSafeAreaView;
