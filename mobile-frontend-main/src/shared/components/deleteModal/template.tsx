import { BlurView } from 'expo-blur';
import React from 'react';
import { Image, Modal, StyleSheet, Text, View } from 'react-native';

import Button, { ButtonType } from '../../../shared/components/button/Button';
import ApiErrorComponent from '../../../shared/components/errors/ApiError';
import { useTranslation } from '../../../shared/context/TranslationContext';
import { useUserProfile } from '../../../shared/context/UserProfileContext';
import {
  accountDetailsModalDescriptionTextColor,
  deleteModalBorder,
  errorTextColor,
} from '../../../styles/colors';
import { TranslationId } from '../../../types/translations';

interface DeleteModal {
  visible: boolean;
  onClose: () => void;
  onDelete: () => void;
  error?: Error | unknown | null;
  defaultError?: TranslationId;
  isLoading?: boolean;
  title: TranslationId;
  description: TranslationId;
}

const DeleteModal = ({
  visible,
  onClose,
  onDelete,
  error,
  isLoading,
  description,
  title,
  defaultError,
}: DeleteModal) => {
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
        onRequestClose={onClose}
        transparent
      >
        <View style={styles.centeredView}>
          <View style={styles.modalView}>
            {selectedGroup?.avatarUrl && !error && (
              <Image
                style={styles.imageStyle}
                source={{
                  uri: selectedGroup?.avatarUrl,
                }}
              />
            )}
            {!error ? (
              <>
                <Text style={styles.title}>{translate(title)}</Text>
                <Text style={styles.description}>{translate(description)}</Text>
              </>
            ) : null}

            {error ? (
              <ApiErrorComponent
                error={error}
                defaultMessage={defaultError ?? 'apiError_unexpectedError'}
              />
            ) : null}

            {!error ? (
              <Button
                style={styles.deleteButton}
                onPress={onDelete}
                isLoading={isLoading}
                title={translate('delete')}
                type={ButtonType.Warning}
              />
            ) : null}

            <Button
              style={styles.cancelButton}
              onPress={onClose}
              title={translate('cancel')}
              type={ButtonType.Secondary}
              disabled={isLoading}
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
  title: {
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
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
  imageStyle: {
    width: 50,
    height: 50,
    borderRadius: 50,
    borderWidth: 1,
    borderColor: deleteModalBorder,
    marginBottom: 20,
    alignSelf: 'center',
  },
});

export default DeleteModal;
