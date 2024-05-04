import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export type TemplateIconProps = {
  icon: React.ReactElement;
  text: string;
  color: string;
  customStyles?: Record<string, string | number>;
};

const TemplateIcon = ({
  icon,
  text,
  color,
  customStyles,
}: TemplateIconProps) => {
  return (
    <View style={[styles.container, customStyles]}>
      <View style={styles.icon}>{icon}</View>
      <Text style={[styles.text, { color }]}>{text}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    display: 'flex',
    flexDirection: 'column',
    marginTop: 26,
  },
  text: {
    fontSize: 9,
    fontFamily: 'Poppins-Regular',
    color: 'white',
    textAlign: 'center',
  },
  icon: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default TemplateIcon;
