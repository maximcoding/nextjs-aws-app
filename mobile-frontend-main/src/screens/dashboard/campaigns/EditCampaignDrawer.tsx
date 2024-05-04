import { useNavigation } from '@react-navigation/native';
import React, { useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import CloseIcon from '../../../images/close-icon.svg';
import EditIcon from '../../../images/edit-icon.svg';
import Drawer from '../../../shared/components/drawer';
import { useTranslation } from '../../../shared/context/TranslationContext';
import {
  dashboardCampaignsEditDrawerEditTextColor,
  dashboardCampaignsEditDrawerHeaderTextColor,
  dashboardCampaignsEditDrawerSeparatorColor,
} from '../../../styles/colors';
import { RootStackNavigation } from '../../../types/navigation';

interface EditCampaignDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  campaignId: string | null;
}

const EditCampaignDrawer = ({
  isOpen,
  onClose,
  campaignId,
}: EditCampaignDrawerProps) => {
  const { translate } = useTranslation();
  const { navigate } = useNavigation<RootStackNavigation>();

  const handleOnEditPress = useCallback(() => {
    if (!campaignId) {
      return;
    }

    onClose();
    navigate('EditCampaign', { campaignId });
  }, [campaignId, navigate, onClose]);

  return (
    <Drawer isOpen={isOpen} onClose={onClose}>
      <View style={styles.main}>
        <View style={styles.headerContainer}>
          <Text style={styles.headerText}>
            {translate('dashboardCampaigns_editCampaignDrawerHeader')}
          </Text>

          <Pressable onPress={onClose} hitSlop={10}>
            <CloseIcon fill={dashboardCampaignsEditDrawerHeaderTextColor} />
          </Pressable>
        </View>

        <View style={styles.separator} />

        <Pressable style={styles.editContainer} onPress={handleOnEditPress}>
          <EditIcon fill={dashboardCampaignsEditDrawerEditTextColor} />
          <Text style={styles.editLabel}>
            {translate('dashboardCampaigns_editCampaignEdit')}
          </Text>
        </Pressable>
      </View>
    </Drawer>
  );
};

const styles = StyleSheet.create({
  main: {
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingTop: 20,
    paddingHorizontal: 20,
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerText: {
    flex: 1,
    fontSize: 16,
    fontFamily: 'Poppins-Medium',
    textAlign: 'center',
    color: dashboardCampaignsEditDrawerHeaderTextColor,
    paddingLeft: 12,
  },
  separator: {
    borderWidth: 1,
    borderColor: dashboardCampaignsEditDrawerSeparatorColor,
    marginTop: 18,
    marginBottom: 26,
  },
  editContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  editLabel: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: dashboardCampaignsEditDrawerEditTextColor,
    paddingLeft: 14,
  },
});

export default EditCampaignDrawer;
