import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import CloseIcon from '../../../images/close-icon.svg';
import ThrashIcon from '../../../images/thrash-icon-temp.svg';
import DeleteModal from '../../../shared/components/deleteModal';
import Drawer from '../../../shared/components/drawer';
import { useTranslation } from '../../../shared/context/TranslationContext';
import {
  storeSettingsEditDrawerDeleteTextColor,
  storeSettingsEditDrawerHeaderTextColor,
  storeSettingsEditDrawerSeparatorColor,
} from '../../../styles/colors';
import StoreHasRunningCampaignsModal from './StoreHasRunningCampaignsModal';
import useDeleteStore from './useDeleteStore.hook';

interface EditCampaignDrawerProps {
  isOpen: boolean;
  storeId: string | null;
  onClose: () => void;
}

const EditStoreDrawer = ({
  isOpen,
  storeId,
  onClose,
}: EditCampaignDrawerProps) => {
  const { translate } = useTranslation();

  const {
    showConfirmationModal,
    showRunningCampaignsModal,
    inProgress,
    changeModal,
    onDelete,
    error,
  } = useDeleteStore(storeId);

  return (
    <>
      <Drawer isOpen={isOpen} onClose={onClose}>
        <View style={styles.main}>
          <View style={styles.headerContainer}>
            <Text style={styles.headerText}>
              {translate('storesSettings_editStoreDrawerHeader')}
            </Text>

            <Pressable onPress={onClose} hitSlop={10}>
              <CloseIcon fill={storeSettingsEditDrawerHeaderTextColor} />
            </Pressable>
          </View>

          <View style={styles.separator} />

          <Pressable
            style={styles.deleteContainer}
            onPress={() => {
              changeModal('confirmation');
              onClose();
            }}
          >
            <ThrashIcon fill={storeSettingsEditDrawerDeleteTextColor} />
            <Text style={styles.deleteLabel}>
              {translate('storesSettings_deleteStore')}
            </Text>
          </Pressable>
        </View>
      </Drawer>
      <DeleteModal
        visible={showConfirmationModal}
        onClose={() => changeModal(null)}
        onDelete={onDelete}
        error={error}
        isLoading={inProgress}
        title="storesSettings_deleteStoreModalHeader"
        description="storesSettings_deleteStoreModalDescription"
        defaultError="apiError_failedToDeleteStore"
      />
      <StoreHasRunningCampaignsModal
        visible={showRunningCampaignsModal}
        closeModal={() => changeModal(null)}
      />
    </>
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
    color: storeSettingsEditDrawerHeaderTextColor,
    paddingLeft: 12,
  },
  separator: {
    borderWidth: 1,
    borderColor: storeSettingsEditDrawerSeparatorColor,
    marginTop: 18,
    marginBottom: 26,
  },
  deleteContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deleteLabel: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: storeSettingsEditDrawerDeleteTextColor,
    paddingLeft: 14,
  },
});

export default EditStoreDrawer;
