import React from 'react';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';

import { MAIN_BLUE } from '../../../../styles/colors';
import { IntegrationType, PosConfig } from '../../../../types/api';
import { useTranslation } from '../../../context/TranslationContext';
import Button from '../../button/Button';
import IntegrationProfiles from '../../integrationProfiles/IntegrationProfiles';
import Subheader from '../../subheader/Subheader';
import BlueDotsWithText from './Dots';

type StorePushEventConnectionProps = {
  imageUri: string;
  pos: PosConfig;
  onDonePress: (pos: IntegrationType) => void;
};

export const StorePushEventConnection = ({
  imageUri,
  pos,
  onDonePress,
}: StorePushEventConnectionProps) => {
  const { translate } = useTranslation();

  const url = pos.integrationInfo?.url;
  const onURLPress = () => Linking.openURL(url ?? '#');

  return (
    <View style={styles.main}>
      <Subheader
        title={translate('storePushEvent_subheaderTitle')}
        description={translate('storePushEvent_subheaderDescription')}
        textPosition="center"
        theme="light"
      />
      <ScrollView>
        <View style={styles.iconContainer}>
          <IntegrationProfiles
            leftImageSource={imageUri}
            rightImageSource={require('../../../../../assets/icon.png')}
          />
        </View>
        <View style={styles.dotsContainer}>
          {pos.integrationInfo && (
            <BlueDotsWithText lines={pos.integrationInfo?.steps ?? []} />
          )}
        </View>
        {url && (
          <View style={styles.textContainer}>
            <Text style={styles.text}>
              For more information{' '}
              <Text style={styles.url} onPress={onURLPress}>
                click here
              </Text>
            </Text>
          </View>
        )}
        <View style={styles.buttonContainer}>
          <Button
            title={translate('storePushEvent_done')}
            onPress={() => onDonePress(pos.integrationType)}
          />
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  main: {
    flex: 1,
    paddingBottom: 10,
    backgroundColor: 'white',
  },

  iconContainer: {
    marginTop: 45,
  },
  dotsContainer: {
    display: 'flex',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    marginTop: 25,
    paddingHorizontal: 55,
  },
  textContainer: {
    display: 'flex',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    paddingHorizontal: 55,
  },
  text: {
    fontSize: 14,
    fontFamily: 'Poppins-Light',
  },
  url: {
    color: MAIN_BLUE,
    fontSize: 14,
    fontFamily: 'Poppins-Bold',
    textDecorationLine: 'underline',
  },
  buttonContainer: {
    paddingHorizontal: 25,
    marginTop: 50,
  },
});
