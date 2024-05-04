import React, { createContext, useContext, useEffect, useState } from 'react';

import { useUserProfile } from '../../shared/context/UserProfileContext';
import { Campaign } from '../../types/api';
import { SinglePageContent } from '../../types/social';
import api from '../../utils/api/api';
import { fromSocialContentToPageContent } from '../../utils/social/mappers';

interface EditCampaignContextState {
  campaignId: string;
  campaign: Campaign | null;
  campaignContent: Array<SinglePageContent>;
  setCampaignContent: (content: Array<SinglePageContent>) => void;
  isFetching: boolean;
}

const EditCampaignContext = createContext<EditCampaignContextState | undefined>(
  undefined
);

interface EditCampaignProviderProps {
  campaignId: string;
  children: React.ReactNode;
}

const EditCampaignProvider = ({
  campaignId,
  children,
}: EditCampaignProviderProps) => {
  // campaignContent may contain media invalid media url!
  const [campaignContent, setCampaignContent] = useState<
    Array<SinglePageContent>
  >([]);

  const [editedCampaign, setEditedCampaign] = useState<Campaign | null>(null);

  const [isFetchingCampaignContent, setIsFetchingCampaignContent] =
    useState(false);

  const { campaigns } = useUserProfile();

  useEffect(() => {
    const fetchCampaignContent = async () => {
      setIsFetchingCampaignContent(true);
      const fetchedCampaignContent = await api.getCampaignContent(campaignId);
      setCampaignContent(
        (fetchedCampaignContent || []).map(fromSocialContentToPageContent)
      );
      setIsFetchingCampaignContent(false);
    };

    if (campaignId) {
      fetchCampaignContent();
      const campaign = campaigns.find(({ id }) => id === campaignId);
      setEditedCampaign(campaign || null);
    }
  }, [campaignId, campaigns]);

  return (
    <EditCampaignContext.Provider
      value={{
        campaignId,
        campaignContent,
        setCampaignContent,
        campaign: editedCampaign,
        isFetching: isFetchingCampaignContent,
      }}
    >
      {children}
    </EditCampaignContext.Provider>
  );
};

export const useEditCampaign = () => {
  const context = useContext(EditCampaignContext);

  if (context === undefined) {
    throw new Error(
      'useEditCampaign must be used within a EditCampaignProvider'
    );
  }

  return context;
};

export default EditCampaignProvider;
