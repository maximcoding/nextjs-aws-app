import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  subheaderBackgroundColor,
  subheaderDarkBackgroundColor,
  subheaderDarkTextColor,
  subheaderDescriptionTextColor,
  subheaderTitleTextColor,
} from '../../../styles/colors';

export enum SubheaderSize {
  small = 'small',
  large = 'large',
}

interface SubheaderProps {
  title: string;
  description: string;
  children?: React.ReactNode;
  textPosition?: 'center' | 'left' | 'right';
  style?: Record<string, string | number>;
  theme?: 'light' | 'dark';
  styleTitle?: Record<string, string | number>;
  styleDescription?: Record<string, string | number>;
  size?: 'small' | 'large';
}

const Subheader: React.FC<SubheaderProps> = ({
  title,
  description,
  children,
  textPosition = 'center',
  style,
  styleTitle = {},
  styleDescription = {},
  theme = 'light',
  size = 'small',
}) => {
  return (
    <View
      style={[
        styles.main,
        theme === 'light' ? styles.lightMain : styles.darkMain,
        size === 'small' ? styles.small : styles.large,
        style,
      ]}
    >
      <Text
        style={{
          ...styles.title,
          textAlign: textPosition,
          color:
            theme === 'light'
              ? subheaderTitleTextColor
              : subheaderDarkTextColor,
          ...styleTitle,
        }}
      >
        {title}
      </Text>
      <Text
        style={{
          ...styles.description,
          textAlign: textPosition,
          color:
            theme === 'light'
              ? subheaderDescriptionTextColor
              : subheaderDarkTextColor,
          ...styleDescription,
        }}
      >
        {description}
      </Text>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  main: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    justifyContent: 'center',
    position: 'relative',
  },
  small: {
    minHeight: 80,
  },
  large: {
    minHeight: 140,
  },
  lightMain: {
    backgroundColor: subheaderBackgroundColor,
  },
  darkMain: {
    backgroundColor: subheaderDarkBackgroundColor,
  },
  title: {
    fontSize: 14,
    paddingBottom: 8,
    fontFamily: 'Poppins-Medium',
  },
  description: {
    fontSize: 12,
    paddingBottom: 7,
    fontFamily: 'Poppins-Light',
  },
});

export default Subheader;
