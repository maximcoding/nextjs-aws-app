import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { useUserProfile } from '../../../shared/context/UserProfileContext';
import { SinglePageContent } from '../../../types/social';
import api from '../../../utils/api/api';
import { fromSocialContentToPageContent } from '../../../utils/social/mappers';
import { useEditCampaign } from '../EditCampaignContext';

// extract to some static variable, in future it is going to be fetched
const MAX_SELECTED_CONTENT = 5;

const useEditCampaignContent = () => {
  const [selectedContent, setSelectedContent] = useState<Array<string>>([]);
  const [socialContent, setSocialContent] = useState<Array<SinglePageContent>>(
    []
  );
  const [error, setError] = useState<Error | unknown | null>(null);

  const { selectedGroupId } = useUserProfile();

  const [isUpdating, setIsUpdating] = useState(false);

  const { campaignId, campaignContent, setCampaignContent } = useEditCampaign();
  const prevContentPage = useRef<Array<SinglePageContent>>([]);

  const handleSelectContent = useCallback(
    (value?: string) => {
      if (value === undefined) {
        throw new Error('Missing required properties');
      }

      setSelectedContent((prevState) => {
        if (prevState.includes(value)) {
          return prevState.filter((content) => content !== value);
        } else if (selectedContent.length >= MAX_SELECTED_CONTENT) {
          return prevState;
        }

        return [...prevState, value];
      });
    },
    [selectedContent]
  );

  const updateCampaignContent = useCallback(async () => {
    if (!selectedGroupId) {
      return;
    }
    setIsUpdating(true);
    setError(null);
    try {
      const content = await api.updateCampaignContent(
        campaignId,
        selectedGroupId,
        selectedContent
      );
      setCampaignContent(
        content ? content.map(fromSocialContentToPageContent) : []
      );
    } catch (err) {
      setError(err);
    } finally {
      setIsUpdating(false);
    }
  }, [campaignId, selectedGroupId, selectedContent, setCampaignContent]);

  useEffect(() => {
    if (prevContentPage?.current?.length <= 0 && socialContent?.length) {
      campaignContent.forEach(({ remoteId }) => {
        handleSelectContent(remoteId);
      });
    }
    prevContentPage.current = socialContent;
  }, [socialContent, campaignContent, handleSelectContent]);

  const sortedContent = useMemo(() => {
    const campaignsRemoteIds = campaignContent.map((item) => item.remoteId);
    const campaignContentPosts = socialContent.filter((social) =>
      campaignsRemoteIds.includes(social.remoteId)
    );
    const restOfPosts = socialContent
      .filter((social) => !campaignsRemoteIds.includes(social.remoteId))
      .sort((a, b) => {
        const bTime = new Date(b.createTime).getTime();
        const aTime = new Date(a.createTime).getTime();
        return bTime - aTime;
      });

    return [...campaignContentPosts, ...restOfPosts];
  }, [socialContent, campaignContent]);

  return {
    content: sortedContent,
    setSocialContent,
    selectedContent,
    handleSelectContent,
    maximumNumberOfContent: MAX_SELECTED_CONTENT,
    updateCampaignContent,
    isUpdating,
    error,
  };
};

export default useEditCampaignContent;
