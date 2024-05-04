import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import IntegrationProfiles from '../../shared/components/integrationProfiles/IntegrationProfiles';
import LocationCard from '../../shared/components/locationCard';
import SectionHeader from '../../shared/components/sectionHeader/SectionHeader';
import { useTranslation } from '../../shared/context/TranslationContext';
import { SocialType } from '../../types/api';

interface SocialPageDetailsProps {
  pageName?: string;
  city?: string;
  state?: string;
  country?: string;
  address?: string;
  socialType: SocialType;
}

const SocialPageDetails = ({
  pageName,
  city,
  state,
  country,
  address,
  socialType,
}: SocialPageDetailsProps) => {
  const { translate } = useTranslation();

  const locationDetails = useMemo(
    () => [
      { label: translate('pageName'), value: pageName },
      { label: translate('address'), value: address },
      { label: translate('city'), value: city },
      { label: translate('state'), value: state },
      { label: translate('country'), value: country },
    ],
    [translate, pageName, address, city, state, country]
  );

  return (
    <View>
      <SectionHeader
        style={styles.header}
        title={translate('chooseSocialPage_locationDetailsHeader')}
        tooltipMessage="Choose Social Page Header"
      />

      <LocationCard details={locationDetails}>
        <IntegrationProfiles
          leftImageSource={
            socialType === 'instagram'
              ? require('../../images/instagram-icon.png')
              : require('../../images/facebook-icon.png')
          }
          rightImageSource={require('../../../assets/icon.png')}
        />
      </LocationCard>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    marginBottom: 20,
  },
});

export default SocialPageDetails;
