import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import Card from '../../shared/components/card/Card';
import ApiError from '../../shared/components/errors/ApiError';
import Subheader from '../../shared/components/subheader/Subheader';
import withKeyboardDismisser from '../../shared/components/withKeyboardDismisser/withKeyboardDismisser';
import { useTranslation } from '../../shared/context/TranslationContext';
import { useUserProfile } from '../../shared/context/UserProfileContext';
import {
  FILTER_GRAY,
  selectBoxDisabledBackgroundColor,
} from '../../styles/colors';
import { appHorizontalPadding } from '../../styles/constants';
import withSafeAreaView from '../../utils/withSafeAreaView';
import useSocialConnect from '../createCampaign/socialPage/useSocialConnect.hook';
import { useSocialAssetsDescription } from './useSocialDescription.hook';

const SocialAssets = () => {
  const { selectedGroup } = useUserProfile();
  const {
    apiError,
    isFacebookConnected,
    isInstagramConnected,
    connectToFacebook,
    connectToInstagram,
  } = useSocialConnect();

  const { translate } = useTranslation();
  const { facebook: facebookStatistics, instagram: instagramStatistics } =
    useSocialAssetsDescription(selectedGroup?.partiallyIntegrated);

  const onFacebookPress = isFacebookConnected ? () => null : connectToFacebook;
  const onInstagramPress = isInstagramConnected
    ? () => null
    : connectToInstagram;

  return (
    <View style={[styles.main]}>
      <Subheader
        style={styles.subheader}
        title={translate('socialAssets_subheaderTitle')}
        description={translate('socialAssets_subheaderDescription')}
      />
      <>
        {apiError && (
          <ApiError
            error={apiError}
            defaultMessage="apiError_connectingToSocialAccountFailed"
          />
        )}
      </>
      <View style={styles.container}>
        <Pressable onPress={onFacebookPress}>
          <Card style={styles.card}>
            <View style={styles.selectBox}>
              <View style={styles.imageStyles}>
                <Image source={require('../../images/facebook-icon.png')} />
              </View>
              <View style={styles.textContainer}>
                <Text style={styles.socialTitle}>{translate('facebook')}</Text>
                <Text style={styles.socialStatistics}>
                  {isFacebookConnected
                    ? facebookStatistics
                    : translate('socialAssets_notConnected')}
                </Text>
              </View>
            </View>
          </Card>
        </Pressable>
        <Pressable onPress={onInstagramPress}>
          <Card style={styles.card}>
            <View style={styles.selectBox}>
              <View style={styles.imageStyles}>
                <Image source={require('../../images/instagram-icon.png')} />
              </View>
              <View style={styles.textContainer}>
                <Text style={styles.socialTitle}>{translate('instagram')}</Text>
                <Text style={styles.socialStatistics}>
                  {isInstagramConnected
                    ? instagramStatistics
                    : translate('socialAssets_notConnected')}
                </Text>
              </View>
            </View>
          </Card>
        </Pressable>
        <Pressable disabled={true}>
          <Card style={styles.disabledCard}>
            <View style={styles.selectBox}>
              <View style={styles.imageStyles}>
                <Image source={require('../../images/tiktok-icon.png')} />
              </View>
              <View style={styles.textContainer}>
                <Text style={styles.socialTitle}>
                  {translate('tiktok_coming_soon')}
                </Text>
              </View>
            </View>
          </Card>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  main: { flex: 1 },
  subheader: {
    height: 80,
    paddingTop: 15,
  },
  container: {
    flex: 1,
    paddingHorizontal: appHorizontalPadding,
    paddingTop: 5,
  },
  card: {
    marginTop: 10,
  },
  disabledCard: {
    marginTop: 10,
    backgroundColor: selectBoxDisabledBackgroundColor,
  },
  selectBox: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignContent: 'space-around',
    justifyContent: 'space-around',
    display: 'flex',
  },
  textContainer: {
    flex: 4,
    justifyContent: 'center',
  },
  socialTitle: {
    textAlign: 'left',
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
  },
  socialStatistics: {
    textAlign: 'left',
    fontSize: 10,
    fontFamily: 'Poppins-Regular',
    color: FILTER_GRAY,
  },
  imageStyles: {
    flex: 1,
    display: 'flex',
    justifyContent: 'center',
    alignContent: 'center',
    padding: 20,
  },
});

export default withKeyboardDismisser(withSafeAreaView(SocialAssets));
