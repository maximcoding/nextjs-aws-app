import { useNavigation } from '@react-navigation/native';
import { useCallback, useMemo, useState } from 'react';

import { useUserProfile } from '../../../shared/context/UserProfileContext';
import useApi from '../../../shared/hooks/useApi.hook';
import { Group, SocialType } from '../../../types/api';
import { CreateCampaignStackNavigation } from '../../../types/navigation';
import facebookAdapter from '../../../utils/social/facebookAdapter';

const isFacebookOrInstagramSocialConnected = (
  socialName: SocialType,
  userGroups: Array<Group>,
  selectedGroupId: string | null
) =>
  Boolean(
    selectedGroupId &&
      userGroups?.find(
        (group) =>
          group.id === selectedGroupId &&
          // check if integration contains pageId. If not, give an option to retry
          group.socials?.find(
            (social) => social.type === socialName && social.socialData?.pageId
          )
      )
  );

const useSocialConnect = () => {
  const { addFacebookToken, addInstagramToken, getUser } = useApi();
  const { navigate } = useNavigation<CreateCampaignStackNavigation>();
  const { userProfile, selectedGroupId, setSelectedGroupId, setUserProfile } =
    useUserProfile();

  const [isConnectingSocial, setIsConnectingSocial] = useState<boolean>(false);

  const [apiError, setApiError] = useState<Error | unknown | null>(null);

  const isFacebookConnected = useMemo(
    () =>
      isFacebookOrInstagramSocialConnected(
        SocialType.Facebook,
        userProfile.groups,
        selectedGroupId
      ),
    [userProfile, selectedGroupId]
  );

  const isInstagramConnected = useMemo(
    () =>
      isFacebookOrInstagramSocialConnected(
        SocialType.Instagram,
        userProfile.groups,
        selectedGroupId
      ),
    [userProfile, selectedGroupId]
  );

  const connectToFacebook = useCallback(async () => {
    try {
      setApiError(null);
      setIsConnectingSocial(true);
      const connectResult = await facebookAdapter.connectFacebook();

      if (!connectResult) {
        return;
      }

      const group = await addFacebookToken({
        accessToken: connectResult.accessToken,
        userId: connectResult.userId,
        groupId: selectedGroupId || undefined,
      });

      const updatedUser = await getUser();

      if (!updatedUser) {
        throw new Error('Fetching user info failed');
      }

      setUserProfile({ groups: updatedUser.groups });

      if (group && group.id !== selectedGroupId) {
        setSelectedGroupId(group.id);
      }

      const partiallyIntegratedSocial = group?.socials?.find(
        (social) => social.type === 'facebook' && !social.socialData.pageId
      );

      if (group && partiallyIntegratedSocial) {
        navigate('ChooseSocialPage', {
          socialId: partiallyIntegratedSocial.id,
          socialType: partiallyIntegratedSocial.type,
        });
      }
    } catch (error) {
      setApiError(error);
    } finally {
      setIsConnectingSocial(false);
    }
  }, [
    addFacebookToken,
    selectedGroupId,
    getUser,
    setUserProfile,
    setSelectedGroupId,
    navigate,
  ]);

  const connectToInstagram = useCallback(async () => {
    try {
      setApiError(null);
      setIsConnectingSocial(true);

      const connectResult = await facebookAdapter.connectInstagram();

      if (!connectResult) {
        return;
      }

      const group = await addInstagramToken({
        accessToken: connectResult.accessToken,
        userId: connectResult.userId,
        groupId: selectedGroupId || undefined,
      });

      const updatedUser = await getUser();

      if (!updatedUser) {
        throw new Error('Fetching user info failed');
      }

      setUserProfile({ groups: updatedUser.groups });

      if (group && group.id !== selectedGroupId) {
        setSelectedGroupId(group.id);
      }

      const partiallyIntegratedSocial = group?.socials?.find(
        (social) => social.type === 'instagram' && !social.socialData.pageId
      );

      if (group && partiallyIntegratedSocial) {
        navigate('ChooseSocialPage', {
          socialId: partiallyIntegratedSocial.id,
          socialType: partiallyIntegratedSocial.type,
        });
      }
    } catch (error) {
      setApiError(error);
    } finally {
      setIsConnectingSocial(false);
    }
  }, [
    addInstagramToken,
    selectedGroupId,
    getUser,
    setUserProfile,
    setSelectedGroupId,
    navigate,
  ]);

  return {
    apiError,
    connectToFacebook,
    connectToInstagram,
    isFacebookConnected,
    isInstagramConnected,
    isConnectingSocial,
  };
};

export default useSocialConnect;
