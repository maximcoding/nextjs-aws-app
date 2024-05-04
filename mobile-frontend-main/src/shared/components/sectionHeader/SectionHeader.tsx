import React from 'react';
import {
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';

import TooltipIcon from '../../../images/tooltip-icon.svg';
import {
  sectionHeaderBottomBorderColor,
  sectionHeaderSeeMoreTextColor,
  sectionHeaderTextColor,
} from '../../../styles/colors';

interface SectionHeaderProps {
  title: string;
  tooltipMessage?: string;
  right?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  titleStyle?: StyleProp<TextStyle>;
}

const SectionHeader = ({
  title,
  tooltipMessage,
  right,
  style,
  titleStyle,
}: SectionHeaderProps) => (
  <View style={[styles.main, style]}>
    <View style={styles.titleContainer}>
      <Text style={[styles.title, titleStyle]}>{title}</Text>
      {tooltipMessage && <TooltipIcon />}
    </View>

    {right}
  </View>
);

const styles = StyleSheet.create({
  main: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: sectionHeaderBottomBorderColor,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 14,
    color: sectionHeaderTextColor,
    fontFamily: 'Poppins-Medium',
    paddingRight: 12,
  },
  seeMoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  seeMore: {
    fontSize: 10,
    fontFamily: 'Poppins-Regular',
    color: sectionHeaderSeeMoreTextColor,
    paddingRight: 10,
  },
});

export default SectionHeader;
