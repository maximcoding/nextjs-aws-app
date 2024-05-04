import React from 'react';
import { StyleSheet, View } from 'react-native';

import RulrrLogo from '../../images/rulrr-logo.svg';
import {
  dashboardHeaderBackgroundColor,
  dashboardHeaderLogoFillColor,
} from '../../styles/colors';
import { IntercomIcon } from '../intercom';

const DashboardHeader = () => (
  <View style={styles.main}>
    <RulrrLogo fill={dashboardHeaderLogoFillColor} width={52} height={20} />
    <View>
      <IntercomIcon />
    </View>
  </View>
);

const styles = StyleSheet.create({
  main: {
    height: 116,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 36,
    backgroundColor: dashboardHeaderBackgroundColor,
  },
  profileImage: {
    width: 24,
    height: 24,
  },
  iconsContainer: {
    display: 'flex',
    flexDirection: 'row-reverse',
  },
});

export default DashboardHeader;
