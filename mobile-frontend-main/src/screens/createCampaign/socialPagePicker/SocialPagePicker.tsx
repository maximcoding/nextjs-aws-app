import { useNavigation } from '@react-navigation/native';
import React, { useCallback, useEffect, useState } from 'react';

import { useUserProfile } from '../../../shared/context/UserProfileContext';
import { SocialPage } from '../../../types/api';
import {
  ChooseSocialPageProps,
  CreateCampaignStackNavigation,
} from '../../../types/navigation';
import api from '../../../utils/api/api';
import ApiError from '../../../utils/api/apiError';
import ChooseSocialPage from '../../chooseSocialPage/ChooseSocialPage';

const SocialPagePicker = ({ route }: ChooseSocialPageProps) => {
  const { navigate } = useNavigation<CreateCampaignStackNavigation>();

  const { updateGroup, selectedGroupId } = useUserProfile();

  const [isLoadingPages, setIsLoadingPages] = useState<boolean>(false);
  const [socialPages, setSocialPages] = useState<Array<SocialPage> | null>(
    null
  );
  const [selectedSocialPageId, setSelectedSocialPageId] = useState<
    string | null
  >(null);
  const [isUpdatingPage, setIsUpdatingPage] = useState<boolean>(false);
  const [apiError, setApiError] = useState<ApiError | null>(null);

  useEffect(() => {
    const fetchSocialPages = async (socialId: string) => {
      if (!selectedGroupId) {
        return;
      }
      setIsLoadingPages(true);

      const fetchedSocialPages = await api.getSocialPages(
        selectedGroupId,
        socialId
      );

      if (!fetchedSocialPages) {
        setIsLoadingPages(false);
        setSocialPages(null);
        return;
      }

      setSocialPages(fetchedSocialPages);
      setSelectedSocialPageId(fetchedSocialPages[0].pageId);

      setIsLoadingPages(false);
    };

    if (route.params?.socialId) {
      fetchSocialPages(route.params.socialId);
    }
  }, [
    route.params?.socialId,
    setIsLoadingPages,
    setSocialPages,
    setSelectedSocialPageId,
    selectedGroupId,
  ]);

  const handleOnPress = useCallback(
    async (customIntegration: boolean) => {
      if (!selectedSocialPageId || !selectedGroupId) {
        return;
      }
      setApiError(null);

      setIsUpdatingPage(true);

      try {
        const group = await api.setSocialPage(
          selectedGroupId,
          route.params?.socialId,
          selectedSocialPageId,
          customIntegration
        );
        if (group) {
          updateGroup(group);
          navigate('SocialPage');
        }
      } catch (error) {
        setApiError(error as ApiError);
      }

      setIsUpdatingPage(false);
    },
    [
      route.params?.socialId,
      setIsUpdatingPage,
      selectedSocialPageId,
      navigate,
      updateGroup,
      selectedGroupId,
    ]
  );

  return (
    <ChooseSocialPage
      onPress={handleOnPress}
      onSelect={setSelectedSocialPageId}
      value={selectedSocialPageId}
      options={socialPages}
      isLoading={isLoadingPages}
      isUpdating={isUpdatingPage}
      socialType={route.params.socialType}
      apiError={apiError}
    />
  );
};

export default SocialPagePicker;
