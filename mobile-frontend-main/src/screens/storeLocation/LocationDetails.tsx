import React, { useCallback } from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';

import Card from '../../shared/components/card/Card';
import IntegrationProfiles from '../../shared/components/integrationProfiles/IntegrationProfiles';
import SectionHeader from '../../shared/components/sectionHeader/SectionHeader';
import { useTranslation } from '../../shared/context/TranslationContext';
import {
  appTextColor,
  squareChooseLocationDetailsSeparatorBorderColor,
  squareChooseLocationDetailsValueTextColor,
} from '../../styles/colors';

interface LocationDetailsProps {
  storeName?: string;
  companyName?: string;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  phoneNumber?: string;
  style?: StyleProp<ViewStyle>;
}

const LocationDetails = ({
  storeName,
  companyName,
  address,
  city,
  state,
  postalCode,
  phoneNumber,
  style,
}: LocationDetailsProps) => {
  const { translate } = useTranslation();

  const renderDetail = useCallback(
    (label: string, value?: string) => (
      <View style={styles.detailContainer}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={styles.detailValue}>{value || '-'}</Text>
      </View>
    ),
    []
  );

  return (
    <View style={[style]}>
      <SectionHeader
        style={styles.header}
        title={translate('squareChooseLocation_locationDetailsHeader')}
        tooltipMessage="Test"
      />

      <Card style={styles.card}>
        <IntegrationProfiles
          leftImageSource={require('../../images/pos-square-icon.png')}
          rightImageSource={require('../../../assets/icon.png')}
        />
        <View style={styles.detailsSeparator} />
        <View>
          {renderDetail(translate('storeName'), storeName)}
          {renderDetail(translate('company'), companyName)}
          {renderDetail(translate('address'), address)}
          {renderDetail(translate('city'), city)}
          {renderDetail(translate('state'), state)}
          {renderDetail(translate('postalCode'), postalCode)}
          {renderDetail(translate('phoneNumber'), phoneNumber)}
        </View>
      </Card>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    marginBottom: 20,
  },
  card: {
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  detailsSeparator: {
    borderWidth: 1,
    borderColor: squareChooseLocationDetailsSeparatorBorderColor,
    marginVertical: 20,
  },
  detailContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 2.5,
  },
  detailLabel: {
    fontSize: 12,
    fontFamily: 'Poppins-Light',
    color: appTextColor,
  },
  detailValue: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: squareChooseLocationDetailsValueTextColor,
  },
});

export default LocationDetails;
