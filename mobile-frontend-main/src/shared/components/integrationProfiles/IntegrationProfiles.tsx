import React from 'react';
import { Image, ImageSourcePropType, StyleSheet, View } from 'react-native';

import ConnectIcon from '../../../images/connect-pos-icon.svg';
import ProfileRing from '../profileRing/ProfileRing';

const getSourceProp = (imageSource: string | ImageSourcePropType) =>
  typeof imageSource === 'string' ? { uri: imageSource } : imageSource;

interface IntegrationProfilesProps {
  leftImageSource: ImageSourcePropType | string;
  rightImageSource: ImageSourcePropType | string;
}

const IntegrationProfiles = ({
  leftImageSource,
  rightImageSource,
}: IntegrationProfilesProps) => (
  <View style={styles.main}>
    <ProfileRing
      image={
        <Image
          style={styles.profileRingImage}
          source={getSourceProp(leftImageSource)}
        />
      }
      size={80}
      showShadow
    />
    <View style={styles.connectContainer}>
      <ConnectIcon />
    </View>
    <ProfileRing
      image={
        <Image
          style={styles.profileRingImage}
          source={getSourceProp(rightImageSource)}
        />
      }
      size={80}
      showShadow
    />
  </View>
);

const styles = StyleSheet.create({
  main: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileRingImage: {
    width: 30,
    height: 30,
  },
  connectContainer: {
    paddingHorizontal: 26,
  },
});

export default IntegrationProfiles;
