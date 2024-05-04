import { uniqBy } from 'lodash';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

import { SocialContent } from '../../types/api';
import useApi from '../hooks/useApi.hook';
import { useUserProfile } from './UserProfileContext';

interface SocialContentState {
  fetchSocialContent: () => Promise<void>;
  fetchMore: () => Promise<void>;
  socialContent: Array<SocialContent>;
  isFetching: boolean;
  isFetchingMore: boolean;
  isInitialized: boolean;
}

interface SocialContentProivderProps {
  children: React.ReactNode;
}

const SocialContentContext = createContext<SocialContentState | undefined>(
  undefined
);

const SocialContentProvider = ({ children }: SocialContentProivderProps) => {
  const { getSocialContent } = useApi();
  const [socialContent, setSocialContent] = useState<Array<SocialContent>>([]);
  const [isFetching, setIsFetching] = useState(false);
  const [isFetchingMore, setIsFetchingMore] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [url, setUrl] = useState<{ fbNextUrl: string; igNextUrl: string }>({
    fbNextUrl: '',
    igNextUrl: '',
  });

  const { selectedGroupId } = useUserProfile();

  useEffect(() => {
    // reset state when groupId changes
    setIsInitialized(false);
    setIsFetching(false);
    setSocialContent([]);
  }, [selectedGroupId]);

  const fetchSocialContent = useCallback(async () => {
    setIsInitialized(true);
    if (!selectedGroupId) {
      return;
    }

    setIsFetching(true);

    const social = await getSocialContent(selectedGroupId, {
      fbNextUrl: '',
      igNextUrl: '',
    });

    setIsFetching(false);

    if (social) {
      setSocialContent(social.content);
    }

    setUrl({
      fbNextUrl: social?.fbNextUrl ?? '',
      igNextUrl: social?.igNextUrl ?? '',
    });
  }, [selectedGroupId, getSocialContent]);

  const fetchMore = async () => {
    if (!url.fbNextUrl && !url.igNextUrl) {
      return;
    }

    if (!selectedGroupId) {
      return;
    }

    setIsFetchingMore(true);
    const social = await getSocialContent(selectedGroupId, url);
    setIsFetchingMore(false);

    if (social) {
      const updatedContent = uniqBy(
        [...socialContent, ...social.content],
        'remoteId'
      );
      setSocialContent(updatedContent);
    }
    setUrl({
      fbNextUrl: social?.fbNextUrl ?? '',
      igNextUrl: social?.igNextUrl ?? '',
    });
  };

  return (
    <SocialContentContext.Provider
      value={{
        isFetching,
        isFetchingMore,
        isInitialized,
        socialContent,
        fetchSocialContent,
        fetchMore,
      }}
    >
      {children}
    </SocialContentContext.Provider>
  );
};

const useSocialContent = () => {
  const context = useContext(SocialContentContext);

  if (context === undefined) {
    throw new Error(
      'useSocialContent must be used within a SocialContentProvider'
    );
  }

  return context;
};

export { SocialContentProvider, useSocialContent };
