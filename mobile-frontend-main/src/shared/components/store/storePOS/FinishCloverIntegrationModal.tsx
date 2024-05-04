import { BlurView } from 'expo-blur';
import React, { useCallback } from 'react';
import { Image, Modal, StyleSheet, Text, View } from 'react-native';

import {
  appBackgroundColor,
  appTextColor,
  cloverFinishIntegrationModalImageRingBackground,
  cloverFinishIntegrationModalImageRingBorderColor,
  cloverFinishIntegrationModalImageRingShadowColor,
  shadowColor,
} from '../../../../styles/colors';
import { useTranslation } from '../../../context/TranslationContext';
import { useUserProfile } from '../../../context/UserProfileContext';
import Button from '../../button/Button';
import { chooseImageComponent } from '../../profileRingSelect/ProfileRingOptionForFilters';

interface CloverInfoModalProps {
  visible: boolean;
  closeModal: () => void;
  onSubmit: () => Promise<void>;
  cloverIconUrl: string | null;
}

const FinishCloverIntegrationModal = ({
  visible,
  closeModal,
  onSubmit,
  cloverIconUrl,
}: CloverInfoModalProps) => {
  const { translate } = useTranslation();
  const { userProfile, selectedGroup } = useUserProfile();

  const profileName = userProfile.firstName?.slice(0, 1) || '-';

  const profileIcon = chooseImageComponent({
    image: selectedGroup?.avatarUrl || null,
    name: profileName,
    style: styles.profileImage,
    color: cloverFinishIntegrationModalImageRingBorderColor,
  });

  const handleOnSubmit = useCallback(() => {
    onSubmit();
    closeModal();
  }, [onSubmit, closeModal]);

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
            {cloverIconUrl && (
              <View style={styles.iconContainer}>
                <View style={[styles.iconRing, styles.leftIconRing]}>
                  {profileIcon}
                </View>
                <View style={[styles.iconRing, styles.rightIconRing]}>
                  <Image
                    source={{ uri: cloverIconUrl }}
                    style={styles.cloverImage}
                  />
                </View>
              </View>
            )}

            <Text style={styles.header}>
              {translate('storePOS_finishCloverIntegration_title')}
            </Text>

            <Text style={styles.text}>
              {translate('storePOS_finishCloverIntegration_description')}
            </Text>

            <Button
              style={styles.button}
              onPress={handleOnSubmit}
              title={translate('continue')}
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
  },
  modalView: {
    marginHorizontal: 20,
    paddingHorizontal: 35,
    paddingVertical: 28,
    backgroundColor: appBackgroundColor,
    borderRadius: 20,
    shadowColor: shadowColor,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  iconContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 18,
  },
  profileImage: {
    width: 25,
    height: 25,
    borderRadius: 50,
  },
  cloverImage: {
    width: 20,
    height: 20,
  },
  iconRing: {
    width: 40,
    height: 40,
    borderRadius: 500,
    borderWidth: 1,
    borderColor: cloverFinishIntegrationModalImageRingBorderColor,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: cloverFinishIntegrationModalImageRingBackground,
    zIndex: 1,
    elevation: 1,
    shadowOffset: {
      width: 6,
      height: 6,
    },
    shadowRadius: 6,
    shadowOpacity: 1,
    shadowColor: cloverFinishIntegrationModalImageRingShadowColor,
  },
  leftIconRing: {
    zIndex: 2,
    marginRight: -4,
  },
  rightIconRing: {
    marginLeft: -4,
  },
  header: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    textAlign: 'center',
  },
  text: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: appTextColor,
    textAlign: 'center',
    paddingBottom: 24,
  },
  button: {
    height: 36,
  },
});

export default FinishCloverIntegrationModal;
