import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { wizardBodyTextColor } from '../../../styles/colors';

type BodyProps = {
  text: string;
};

const Body = ({ text }: BodyProps) => {
  return (
    <View>
      <Text style={styles.text}>{text}</Text>
    </View>
  );
};

export default Body;

const styles = StyleSheet.create({
  text: {
    color: wizardBodyTextColor,
    textAlign: 'center',
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
  },
});
