import React from 'react';
import { Keyboard, Pressable, StyleSheet } from 'react-native';

const withKeyboardDismisser =
  <T,>(Component: React.ComponentType<T>) =>
  (props: T & Record<string, unknown>) =>
    (
      <Pressable style={styles.container} onPress={Keyboard.dismiss}>
        <Component {...props} />
      </Pressable>
    );

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default withKeyboardDismisser;
