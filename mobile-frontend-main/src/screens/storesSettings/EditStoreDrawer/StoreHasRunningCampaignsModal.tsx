import { BlurView } from 'expo-blur';
import React from 'react';
import { Image, Modal, StyleSheet, Text, View } from 'react-native';

import Button, { ButtonType } from '../../../shared/components/button/Button';
import { useTranslation } from '../../../shared/context/TranslationContext';
import { useUserProfile } from '../../../shared/context/UserProfileContext';
import { accountDetailsModalDescriptionTextColor } from '../../../styles/colors';

interface StoreHasRunningCampaignsModalProps {
  visible: boolean;
  closeModal: () => void;
}

const StoreHasRunningCampaignsModal = ({
  visible,
  closeModal,
}: StoreHasRunningCampaignsModalProps) => {
  const { translate } = useTranslation();
  const { selectedGroup } = useUserProfile();

  return (
    <>
      {visible && (
        <BlurView tint="light" intensity={60} style={StyleSheet.absoluteFill} />
      )}
      <Modal
        animationType="slide"
        visible={visible}
        onRequestClose={closeModal}
        transparent
      >
        <View style={styles.centeredView}>
          <View style={styles.modalView}>
            {selectedGroup?.avatarUrl && (
              <Image
                style={styles.imageStyle}
                source={{
                  uri: selectedGroup?.avatarUrl,
                }}
              />
            )}
            <Text style={styles.description}>
              {translate(
                'storesSettings_storeHasRunningCampaignsModalDescription'
              )}
            </Text>

            <Button
              style={styles.closeButton}
              onPress={closeModal}
              title={translate('close')}
              type={ButtonType.Secondary}
            />
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalView: {
    margin: 20,
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 35,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  description: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: accountDetailsModalDescriptionTextColor,
    textAlign: 'center',
  },
  closeButton: {
    marginTop: 20,
  },
  imageStyle: {
    width: 50,
    height: 50,
    borderRadius: 50,
    borderWidth: 1,
    marginBottom: 20,
    alignSelf: 'center',
  },
});

export default StoreHasRunningCampaignsModal;
