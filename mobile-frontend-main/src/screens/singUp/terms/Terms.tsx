import { useNavigation } from '@react-navigation/native';
import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import Button from '../../../shared/components/button/Button';
import FadedScrollView from '../../../shared/components/fadedScrollView';
import { useTranslation } from '../../../shared/context/TranslationContext';
import { useUserProfile } from '../../../shared/context/UserProfileContext';
import useApi from '../../../shared/hooks/useApi.hook';
import {
  termsLastRevisedTextColor,
  termsParagraphHeaderTextColor,
  termsParagraphTextColor,
} from '../../../styles/colors';
import {
  appHorizontalPadding,
  screenWithScrollHorizontalPadding,
  scrollContainerHorizontalPadding,
} from '../../../styles/constants';
import { CompositedStackNavigation } from '../../../types/navigation';
import analyticsProvider from '../../../utils/analyticsProvider';
import withSafeAreaView from '../../../utils/withSafeAreaView';
import termsContent from './termsContent.json';

const Terms = () => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const { translate } = useTranslation();
  const { reset } = useNavigation<CompositedStackNavigation>();
  const { updateUser } = useApi();
  const { setUserProfile } = useUserProfile();

  const handleOnPress = useCallback(async () => {
    setIsLoading(true);
    await updateUser({ termsAccepted: true });
    setUserProfile({ termsAccepted: true });
    setIsLoading(false);
    reset({
      index: 1,
      routes: [{ name: 'Dashboard' }, { name: 'CreateCampaign' }],
    });
  }, [updateUser, setIsLoading, reset, setUserProfile]);

  const renderTermsSections = useCallback(
    () =>
      termsContent.sections.map((section) => (
        <View key={section.name}>
          <Text style={styles.paragraphHeader}>{section.name}</Text>
          {section.content.map((content, index) => (
            <Text style={styles.paragraph} key={`${section.name}-${index}`}>
              {content}
            </Text>
          ))}
        </View>
      )),
    []
  );

  useEffect(() => {
    const prepare = async () => {
      await analyticsProvider.screenView('Terms');
    };

    prepare();
  }, []);

  return (
    <View style={styles.main}>
      <FadedScrollView style={styles.container} showTopFade>
        <Text style={styles.revised}>{termsContent.lastRevised}</Text>
        <Text style={styles.paragraph}>{termsContent.mainParagraph}</Text>
        <View>{renderTermsSections()}</View>
      </FadedScrollView>

      <Button
        style={styles.button}
        onPress={handleOnPress}
        title={translate('terms_agreeButtonText')}
        isLoading={isLoading}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  main: {
    flex: 1,
  },
  container: {
    flex: 1,
    marginHorizontal: screenWithScrollHorizontalPadding,
    paddingHorizontal: scrollContainerHorizontalPadding,
  },
  revised: {
    fontSize: 10,
    paddingVertical: 10,
    color: termsLastRevisedTextColor,
    fontFamily: 'Poppins-Light',
  },
  paragraphHeader: {
    fontSize: 12,
    color: termsParagraphHeaderTextColor,
    paddingVertical: 5,
    fontFamily: 'Poppins-Medium',
  },
  paragraph: {
    fontSize: 10,
    color: termsParagraphTextColor,
    textAlign: 'justify',
    paddingBottom: 5,
    fontFamily: 'Poppins-Regular',
  },

  button: { marginTop: 20, marginHorizontal: appHorizontalPadding },
});

export default withSafeAreaView(Terms);
