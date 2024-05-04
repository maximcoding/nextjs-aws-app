import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';

import { SinglePageContent } from '../../types/social';

type CreateCampaignContextState = {
  pageContent: Array<SinglePageContent>;
  setPageContent: (value: Array<SinglePageContent>) => void;
  // List of remote ids
  selectedContent: Array<string>;
  handleSelectContent: (value?: string) => void;
  maximumNumberOfContent: number;
};

export const MAX_SELECTED_CONTENT = 5;

interface CreateCampaignProviderProps {
  children: React.ReactNode;
}

const CreateCampaignContext = createContext<
  CreateCampaignContextState | undefined
>(undefined);

const CreateCampaignProvider = ({ children }: CreateCampaignProviderProps) => {
  const [pageContent, setPageContent] = useState<Array<SinglePageContent>>([]);
  const [selectedContent, setSelectedContent] = useState<Array<string>>([]);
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

  useEffect(() => {
    if (prevContentPage?.current?.length <= 0 && pageContent?.length) {
      pageContent.forEach((content, index) => {
        if (index < MAX_SELECTED_CONTENT) {
          handleSelectContent(content.remoteId);
        }
      });
    }
    prevContentPage.current = pageContent;
  }, [pageContent, handleSelectContent]);

  return (
    <CreateCampaignContext.Provider
      value={{
        maximumNumberOfContent: MAX_SELECTED_CONTENT,
        pageContent,
        setPageContent,
        selectedContent,
        handleSelectContent,
      }}
    >
      {children}
    </CreateCampaignContext.Provider>
  );
};

const useCreateCampaign = () => {
  const context = useContext(CreateCampaignContext);

  if (context === undefined) {
    throw new Error(
      'useCreateCampaign must be used within a CreateCampaignProvider'
    );
  }

  return context;
};

export { CreateCampaignProvider, useCreateCampaign };
