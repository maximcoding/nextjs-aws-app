import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import Drawer from '../../../shared/components/drawer';
import {
  wizardBackgroundColor,
  wizardButtonBackgroundColor,
  wizardButtonTextColor,
  wizardHeaderTextColor,
} from '../../../styles/colors';
import Button from '../button/Button';

interface WizardProps {
  header: string;
  body: React.ReactElement;
  button: string;
  onClose?: () => void;
}

const Wizard = ({ header, body, button, onClose }: WizardProps) => {
  const [isOpen, setIsOpen] = useState(true);

  const handleOnClose = () => {
    setIsOpen(false);

    onClose?.();
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={handleOnClose}
      handleIndicatorStyle={styles.indicator}
      backgroundStyle={styles.drawer}
    >
      <View style={styles.main}>
        <ScrollView nestedScrollEnabled={true}>
          <View style={styles.headerContainer}>
            <Text style={styles.headerText}>{header}</Text>
          </View>
          <View style={styles.bodyContainer}>{body}</View>
        </ScrollView>
        <View style={styles.buttonContainer}>
          <Button
            onPress={handleOnClose}
            title={button}
            style={styles.button}
            textStyles={styles.buttonText}
          />
        </View>
      </View>
    </Drawer>
  );
};

const styles = StyleSheet.create({
  main: {
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingTop: 10,
    paddingHorizontal: 20,
    display: 'flex',
    justifyContent: 'space-around',
    height: 200,
  },
  bodyContainer: {
    flex: 2,
  },
  headerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerText: {
    color: wizardHeaderTextColor,
    fontSize: 20,
    fontFamily: 'Poppins-Bold',
  },
  indicator: {
    display: 'none',
  },
  drawer: {
    backgroundColor: wizardBackgroundColor,
    borderRadius: 30,
  },
  buttonContainer: {
    flex: 1,
  },
  button: {
    marginTop: 20,
    backgroundColor: wizardButtonBackgroundColor,
    height: 40,
  },
  buttonText: {
    color: wizardButtonTextColor,
  },
});

export default Wizard;
