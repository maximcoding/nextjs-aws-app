import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';

import Button from '../../../shared/components/button/Button';
import ApiError from '../../../shared/components/errors/ApiError';
import getSelectBoxWidth from '../../../shared/components/selectBox/getSelectBoxWidth';
import SelectBox, {
  Mode,
} from '../../../shared/components/selectBox/SelectBox';
import Subheader from '../../../shared/components/subheader/Subheader';
import { Body } from '../../../shared/components/wizard';
import Wizard from '../../../shared/components/wizard/Wizard';
import { useTranslation } from '../../../shared/context/TranslationContext';
import { useUserProfile } from '../../../shared/context/UserProfileContext';
import useAsyncStorage from '../../../shared/hooks/useAsyncStorage.hook';
import { selectBoxDisabledImageTintColor } from '../../../styles/colors';
import { appHorizontalPadding } from '../../../styles/constants';
import {
  Wizard as WizardType,
  WIZARD_ASYNC_KEY,
} from '../../../types/asyncStorage';
import { CreateCampaignStackNavigation } from '../../../types/navigation';
import analyticsProvider from '../../../utils/analyticsProvider';
import withSafeAreaView from '../../../utils/withSafeAreaView';
import useSocialConnect from './useSocialConnect.hook';

const SocialPage = () => {
  const [isConnectionTriggered, setIsConnectionTriggered] = useState(false);

  const { translate } = useTranslation();
  const { navigate } = useNavigation<CreateCampaignStackNavigation>();

  const { width } = useWindowDimensions();
  const selectBoxDimensions = useMemo(
    () => ({
      height: 142,
      width: getSelectBoxWidth({
        paddingBetweenSelects: 10,
        selectsInRow: 3,
        minWidth: 100,
        windowWidth: width,
      }),
    }),
    [width]
  );

  const { value, setItem, isError, isLoading } =
    useAsyncStorage<WizardType>(WIZARD_ASYNC_KEY);
  const shouldShowWizard = !isLoading && !isError && !value?.socialPage;

  const {
    apiError,
    connectToFacebook,
    connectToInstagram,
    isFacebookConnected,
    isInstagramConnected,
    isConnectingSocial,
  } = useSocialConnect();

  const { refreshUser, setSelectedGroupId, selectedGroupId } = useUserProfile();

  useEffect(() => {
    if (isConnectingSocial) {
      setIsConnectionTriggered(true);
    }
  }, [isConnectingSocial]);

  useEffect(() => {
    // If user connects to FB/IG and it fails but group was created,
    // we want to set this group and do not create another one when user tries once again
    if ((!apiError && !isConnectionTriggered) || selectedGroupId) {
      return;
    }

    const setGroup = async () => {
      setIsConnectionTriggered(false);

      const user = await refreshUser();
      const groupId = user?.groups?.[-1]?.id;

      if (groupId) {
        setSelectedGroupId(groupId);
      }
    };

    setGroup();
  }, [
    apiError,
    isConnectionTriggered,
    refreshUser,
    setSelectedGroupId,
    selectedGroupId,
  ]);

  const handleOnButtonPress = async () => {
    const user = await refreshUser();
    const selectedGroup = user?.groups?.find(
      (group) => group.id === selectedGroupId
    );
    if (selectedGroup?.partiallyIntegrated) {
      return navigate('StorePOS');
    }
    navigate('PageContent');
  };

  useEffect(() => {
    const prepare = async () => {
      await analyticsProvider.screenView('CampaignSelectSocialProvider');
    };

    prepare();
  }, []);

  return (
    <View style={styles.main}>
      <Subheader
        title={translate('socialPage_subheaderTitle')}
        description={translate('socialPage_subheaderDescription')}
      />
      <>
        {apiError && (
          <ApiError
            error={apiError}
            defaultMessage="apiError_connectingToSocialAccountFailed"
          />
        )}
      </>
      {isConnectingSocial ? (
        <ActivityIndicator style={styles.loader} size="large" />
      ) : (
        <View style={styles.container}>
          <View style={styles.socialContainer}>
            <SelectBox
              mode={Mode.Trigger}
              style={styles.selectBox}
              image={
                <Image source={require('../../../images/facebook-icon.png')} />
              }
              description={translate('facebook')}
              onPress={connectToFacebook}
              isSelected={isFacebookConnected}
              isBadgeVisible={isFacebookConnected}
              centerImages
              {...selectBoxDimensions}
            />
            <SelectBox
              mode={Mode.Trigger}
              style={styles.selectBox}
              image={
                <Image source={require('../../../images/instagram-icon.png')} />
              }
              description={translate('instagram')}
              onPress={connectToInstagram}
              isSelected={isInstagramConnected}
              isBadgeVisible={isInstagramConnected}
              centerImages
              {...selectBoxDimensions}
            />
            <SelectBox
              mode={Mode.Trigger}
              style={styles.selectBox}
              image={
                <Image
                  style={styles.disabledSelectBox}
                  source={require('../../../images/tiktok-icon.png')}
                />
              }
              description={translate('tiktok')}
              isSelected={false}
              onPress={() => null}
              centerImages
              disabled
              {...selectBoxDimensions}
            />
          </View>

          {(isFacebookConnected || isInstagramConnected) && (
            <Button
              onPress={handleOnButtonPress}
              title={translate('continue')}
            />
          )}
        </View>
      )}
      {shouldShowWizard && (
        <Wizard
          body={<Body text={translate('wizard_socialPage_body')} />}
          header={translate('wizard_socialPage_header')}
          button={translate('wizard_socialPage_button')}
          onClose={() =>
            setItem((prevValue) => ({ ...prevValue, socialPage: true }))
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  main: {
    flex: 1,
    paddingBottom: 20,
  },
  container: {
    flex: 1,
    paddingHorizontal: appHorizontalPadding,
    paddingTop: 20,
    justifyContent: 'space-between',
  },
  socialContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -5,
    marginVertical: -6,
  },
  selectBox: {
    marginHorizontal: 5,
    marginVertical: 6,
  },
  // TODO: Remove after enabling TikTok social integration
  disabledSelectBox: {
    tintColor: selectBoxDisabledImageTintColor,
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default withSafeAreaView(SocialPage);
