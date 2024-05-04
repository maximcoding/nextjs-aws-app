import React from 'react';
import { Pressable, StyleSheet } from 'react-native';

import Icon from '../../images/intercom-icon.svg';
import { intercomIconBackground } from '../../styles/colors';
import { useIntercom } from './useIntercom.hook';

export const IntercomIcon = () => {
  const { openIntercom, isError } = useIntercom();

  if (isError) {
    return null;
  }

  return (
    <Pressable style={styles.container} onPress={openIntercom}>
      <Icon height={21} />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: intercomIconBackground,
    borderRadius: 50,
    width: 38,
    height: 38,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
