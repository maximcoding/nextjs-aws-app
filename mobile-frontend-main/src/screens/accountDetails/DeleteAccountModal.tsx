import React, { useEffect } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';

import Button, { ButtonType } from '../../shared/components/button/Button';
import { useTranslation } from '../../shared/context/TranslationContext';
import useTimer from '../../shared/hooks/useTimer.hook';
import {
  accountDetailsModalDescriptionTextColor,
  accountDetailsModalTitleTextColor,
  errorTextColor,
} from '../../styles/colors';
import { TranslationId } from '../../types/translations';

interface DeleteAccountModalProps {
  visible: boolean;
  closeModal: () => void;
  onDelete: () => void;
  error?: TranslationId | null;
  isLoading?: boolean;
}

const DeleteAccountModal = ({
  visible,
  closeModal,
  onDelete,
  error,
  isLoading,
}: DeleteAccountModalProps) => {
  const { displayTime, startTimer, hasTimerFinished } = useTimer();
  const { translate } = useTranslation();

  useEffect(() => {
    if (visible) {
      startTimer(5);
    }
  }, [startTimer, visible]);

  return (
    <Modal
      animationType="slide"
      visible={visible}
      onRequestClose={closeModal}
      transparent
    >
      <View style={styles.centeredView}>
        <View style={styles.modalView}>
          <Text style={styles.title}>
            {translate('accountDetails_deleteAccountModalHeader')}
          </Text>

          <Text style={styles.description}>
            {translate('accountDetails_deleteAccountModalDescription')}
          </Text>

          {error && <Text style={styles.error}>{translate(error)}</Text>}

          <Button
            style={styles.deleteButton}
            onPress={onDelete}
            disabled={!hasTimerFinished}
            isLoading={isLoading}
            title={
              hasTimerFinished
                ? translate('accountDetails_deleteAccountModalSubmit')
                : displayTime()
            }
            type={ButtonType.Warning}
          />

          <Button
            style={styles.cancelButton}
            onPress={closeModal}
            title={translate('cancel')}
            type={ButtonType.Secondary}
            disabled={isLoading}
          />
        </View>
      </View>
    </Modal>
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
  title: {
    fontSize: 16,
    fontFamily: 'Poppins-Bold',
    color: accountDetailsModalTitleTextColor,
    textAlign: 'center',
    paddingBottom: 10,
  },
  description: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: accountDetailsModalDescriptionTextColor,
    textAlign: 'center',
  },
  cancelButton: {
    marginTop: 20,
  },
  deleteButton: {
    marginTop: 30,
  },
  error: {
    color: errorTextColor,
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    textAlign: 'center',
    marginTop: 20,
  },
});

export default DeleteAccountModal;
