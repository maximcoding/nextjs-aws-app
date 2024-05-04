import React, { useCallback, useState } from 'react';
import {
  Keyboard,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import CloseIcon from '../../../images/close-icon.svg';
import {
  appBackgroundColor,
  borderColor,
  iconFill,
  shadowColor,
} from '../../../styles/colors';
import { Location } from '../../../types/common';
import { useTranslation } from '../../context/TranslationContext';
import Button from '../button/Button';
import LocationInput from '../locationInput';

interface ChooseLocationModalProps {
  visible: boolean;
  close: () => void;
  onSelect: (data: Location) => void;
  value?: Location | null;
  inputPlaceholder?: string;
}

const ChooseLocationModal = ({
  visible,
  close,
  onSelect,
  value,
  inputPlaceholder,
}: ChooseLocationModalProps) => {
  const { translate } = useTranslation();

  const [selectedLocation, setSelectedLocation] = useState<Location | null>(
    null
  );

  const handleOnSelect = useCallback((data: Location) => {
    setSelectedLocation(data);
  }, []);

  const handleOnConfirm = useCallback(() => {
    if (!selectedLocation) {
      return;
    }

    onSelect(selectedLocation);
    close();
  }, [onSelect, selectedLocation, close]);

  return (
    <Modal
      animationType="slide"
      visible={visible}
      onRequestClose={close}
      transparent
    >
      <Pressable style={styles.centeredView} onPress={Keyboard.dismiss}>
        <View style={styles.modalView}>
          <View style={styles.headerContainer}>
            <Text style={styles.header}>
              {translate('chooseLocationModal_header')}
            </Text>
            <Pressable onPress={close}>
              <Text>
                <CloseIcon fill={iconFill} />
              </Text>
            </Pressable>
          </View>

          <LocationInput
            onSelect={handleOnSelect}
            value={value}
            placeholder={
              inputPlaceholder || translate('chooseLocationModal_placeholder')
            }
          />

          {Boolean(selectedLocation) && (
            <Button onPress={handleOnConfirm} title={translate('confirm')} />
          )}
        </View>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  centeredView: {
    flex: 1,
    justifyContent: 'center',
  },
  modalView: {
    height: '40%',
    marginHorizontal: 20,
    padding: 10,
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
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 10,
    marginBottom: 20,
    borderBottomWidth: 2,
    borderColor: borderColor,
  },
  header: {
    fontSize: 15,
    fontFamily: 'Poppins-Medium',
  },
});

export default ChooseLocationModal;
