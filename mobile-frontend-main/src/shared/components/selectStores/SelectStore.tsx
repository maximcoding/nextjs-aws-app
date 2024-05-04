import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import POSManual from '../../../images/pos-manual.svg';
import {
  selectBoxBorderColor,
  selectBoxSelectedBorderColor,
  shadowColor,
  storesSettingsDescriptionTextColor,
} from '../../../styles/colors';
import { PosConfig, StoreLocation } from '../../../types/api';
import envProvider from '../../../utils/envProvider';
import { useUserProfile } from '../../context/UserProfileContext';
import Card from '../card/Card';

const getPosIconUrl = (posConfigs: PosConfig[], type: string | undefined) => {
  const posIcon = posConfigs.find((config) => config.key === type)?.icon;
  return posIcon ? `https://${envProvider.awsPosBucket}/${posIcon}` : null;
};

interface ListItemProps {
  name: string;
  address?: StoreLocation;
  type?: string;
  onPress: () => void;
  isActive: boolean;
}

const StoreItem = ({
  name,
  address,
  type,
  isActive,
  onPress,
}: ListItemProps) => {
  const { posConfig } = useUserProfile();
  const posIconUrl = getPosIconUrl(posConfig, type);
  const addressLine =
    address && address.city && address.addressLine
      ? `${address.city}, ${address.addressLine}`
      : '';

  return (
    <Pressable onPress={onPress}>
      <Card
        style={[
          styles.main,
          {
            borderColor: isActive
              ? selectBoxSelectedBorderColor
              : selectBoxBorderColor,
          },
        ]}
      >
        <View style={styles.itemContainer}>
          <View style={styles.icon}>
            {posIconUrl ? (
              <Image source={{ uri: posIconUrl }} style={styles.iconImage} />
            ) : (
              <POSManual width={40} height={40} />
            )}
          </View>
          <View style={styles.description}>
            <Text style={styles.descriptionName}>{name}</Text>
            <Text style={styles.descriptionAddress}>{addressLine}</Text>
          </View>
        </View>
      </Card>
    </Pressable>
  );
};

export default StoreItem;

const styles = StyleSheet.create({
  main: {
    margin: 5,
    marginHorizontal: 20,
    paddingHorizontal: 10,
    paddingVertical: 15,
    shadowColor: shadowColor,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    borderWidth: 1.5,
    borderRadius: 10,
    paddingTop: 8,
  },
  itemContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  icon: {
    flex: 2,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  iconImage: {
    width: 40,
    height: 40,
  },
  description: {
    flex: 8,
  },
  descriptionName: {
    fontFamily: 'Poppins-Regular',
    fontSize: 14,
  },
  descriptionAddress: {
    fontFamily: 'Poppins-Light',
    color: storesSettingsDescriptionTextColor,
    fontSize: 10,
  },
});
