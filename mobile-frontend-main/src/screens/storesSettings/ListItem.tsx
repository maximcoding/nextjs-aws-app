import React, { useMemo } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import EditDots from '../../images/edit-dots-icon.svg';
import POSManual from '../../images/pos-manual.svg';
import Card from '../../shared/components/card/Card';
import { useUserProfile } from '../../shared/context/UserProfileContext';
import {
  shadowColor,
  storesSettingsDescriptionTextColor,
} from '../../styles/colors';
import { StoreLocation } from '../../types/api';
import envProvider from '../../utils/envProvider';

interface ListItemProps {
  onEditPress: () => void;
  name: string;
  address?: StoreLocation;
  type?: string;
}

const ListItem = ({ onEditPress, name, address, type }: ListItemProps) => {
  const { posConfig } = useUserProfile();
  const posIconUrl = useMemo(() => {
    const posIcon = posConfig.find((config) => config.key === type)?.icon;
    return posIcon ? `https://${envProvider.awsPosBucket}/${posIcon}` : null;
  }, [posConfig, type]);

  const addressLine =
    address && address.city && address.addressLine
      ? `${address.city}, ${address.addressLine}`
      : '';

  return (
    <Card style={styles.main}>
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
        <Pressable onPress={onEditPress} hitSlop={10} style={styles.edit}>
          <EditDots />
        </Pressable>
      </View>
    </Card>
  );
};

export default ListItem;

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
  edit: {
    alignSelf: 'flex-start',
    flex: 1,
  },
});
