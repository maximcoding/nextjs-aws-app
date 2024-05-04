import { useEffect, useMemo } from 'react';

import { useSocialContent } from '../../../shared/context/SocialContentContext';
import { fromSocialContentToPageContent } from '../../../utils/social/mappers';
import { useEditCampaign } from '../EditCampaignContext';

const useCampaignContent = () => {
  // may contain not valid media url
  const { campaignContent, isFetching: isFetchingCampaignContent } =
    useEditCampaign();

  // should contain fresh media url but won't contain id
  const {
    socialContent,
    isInitialized: isInitializedSocialContent,
    isFetching: isFetchingSocialContent,
    fetchSocialContent,
  } = useSocialContent();

  // so mix'em up! using remote id
  const filteredCmapaignContent = useMemo(() => {
    const campaignContentRemoteIds = campaignContent.map(
      ({ remoteId }) => remoteId
    );
    return socialContent
      .filter(({ remoteId }) => campaignContentRemoteIds.includes(remoteId))
      .map(fromSocialContentToPageContent);
  }, [socialContent, campaignContent]);

  useEffect(() => {
    if (!isInitializedSocialContent && !isFetchingSocialContent) {
      fetchSocialContent();
    }
  }, [isInitializedSocialContent, isFetchingSocialContent, fetchSocialContent]);

  return {
    campaignContent: filteredCmapaignContent,
    isFetching: isFetchingCampaignContent || isFetchingSocialContent,
  };
};

export default useCampaignContent;
