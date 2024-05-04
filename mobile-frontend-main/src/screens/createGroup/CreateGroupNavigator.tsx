import { HeaderBackButton } from '@react-navigation/elements';
import { useNavigation } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React, { useCallback } from 'react';
import { Platform, StyleSheet } from 'react-native';

import { useTranslation } from '../../shared/context/TranslationContext';
import {
  CompositedStackNavigation,
  CreateGroupStack,
} from '../../types/navigation';
import SocialPage from './SocialPage/SocialPage';
import SocialPagePicker from './socialPagePicker';
import SuccessPage from './SuccessPage/SuccessPage';

const { Navigator, Screen } = createNativeStackNavigator<CreateGroupStack>();

const isAndroid = Platform.OS === 'android';

const CreateGroupNavigator = () => {
  const { translate } = useTranslation();
  const { goBack } = useNavigation<CompositedStackNavigation>();

  const SocialPageHeaderButton = useCallback(
    () => (
      <HeaderBackButton
        style={isAndroid ? styles.headerLeftAndroid : styles.headerLeftIOS}
        onPress={goBack}
      />
    ),
    [goBack]
  );

  return (
    <Navigator
      initialRouteName="SocialPage"
      screenOptions={{
        title: translate('navigation_createGroup'),
        headerBackTitleVisible: false,
        gestureEnabled: true,
      }}
    >
      <Screen
        name="SocialPage"
        component={SocialPage}
        options={{
          headerLeft: SocialPageHeaderButton,
        }}
      />
      <Screen name="CreatedGroupSuccessPage" component={SuccessPage} />
      <Screen name="ChooseSocialPage" component={SocialPagePicker} />
    </Navigator>
  );
};

const styles = StyleSheet.create({
  headerLeftIOS: {
    marginLeft: -16,
  },
  headerLeftAndroid: {
    marginLeft: -5,
    marginRight: 30,
  },
  closeIconIOS: {
    marginLeft: -8,
  },
  closeIconAndroid: {
    marginLeft: 0,
    marginRight: 30,
  },
});

export default CreateGroupNavigator;
