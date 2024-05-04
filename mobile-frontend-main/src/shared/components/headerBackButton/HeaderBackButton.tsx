import { HeaderBackButton as ReactHaderBackButton } from '@react-navigation/elements';
import React from 'react';
import { Platform, StyleSheet } from 'react-native';

interface HeaderBackButtonProps {
  onPress: () => void;
}

const isAndroid = Platform.OS === 'android';

const HeaderBackButton = ({ onPress }: HeaderBackButtonProps) => {
  return (
    <ReactHaderBackButton
      style={isAndroid ? styles.headerLeftAndroid : styles.headerLeftIOS}
      onPress={onPress}
    />
  );
};

export default HeaderBackButton;

const styles = StyleSheet.create({
  headerLeftIOS: {
    marginLeft: -16,
  },
  headerLeftAndroid: {
    marginLeft: -5,
    marginRight: 30,
  },
});
