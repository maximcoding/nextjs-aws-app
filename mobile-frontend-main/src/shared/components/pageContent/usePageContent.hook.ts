import { useCallback, useEffect, useState } from 'react';

import { SinglePageContent } from '../../../types/social';
import { fromSocialContentToPageContent } from '../../../utils/social/mappers';
import { useSocialContent } from '../../context/SocialContentContext';

interface UsePageContentProps {
  onContentChange: (content: SinglePageContent[]) => void;
}

const usePageContent = ({ onContentChange }: UsePageContentProps) => {
  const { isInitialized, isFetching, socialContent, fetchSocialContent } =
    useSocialContent();

  const [isRefreshingContent, setIsRefreshingContent] = useState(false);

  useEffect(() => {
    const mappedSocialContent = socialContent
      .filter((content) => content.message && content.image)
      .map(fromSocialContentToPageContent);
    onContentChange(mappedSocialContent);
  }, [socialContent, onContentChange]);

  // initial content fetching and preselecting
  useEffect(() => {
    // skip fetching if already fetched content
    if (isInitialized) {
      return;
    }
    fetchSocialContent();
  }, [fetchSocialContent, isInitialized]);

  const refreshContent = useCallback(async () => {
    setIsRefreshingContent(true);

    await fetchSocialContent();

    setIsRefreshingContent(false);
  }, [fetchSocialContent]);

  return {
    isLoadingContent: isFetching,
    isRefreshingContent,
    refreshContent,
  };
};

export default usePageContent;
