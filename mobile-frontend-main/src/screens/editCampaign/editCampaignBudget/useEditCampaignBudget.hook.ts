import { useCallback, useState } from 'react';

import { useUserProfile } from '../../../shared/context/UserProfileContext';
import api from '../../../utils/api/api';

interface UseEditCampaignBudgetParams {
  pricingId: string | null;
  campaignId: string;
}

const useEditCampaignBudget = ({
  pricingId,
  campaignId,
}: UseEditCampaignBudgetParams) => {
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setUpdateError] = useState<Error | null | unknown>();

  const { updateCampaign } = useUserProfile();

  const updateCampaignBudget = useCallback(async () => {
    if (!pricingId) {
      return;
    }
    setIsUpdating(true);
    setUpdateError(null);
    try {
      const updatedCampaign = await api.updateCampaignBudget(
        campaignId,
        pricingId
      );
      if (updatedCampaign) {
        updateCampaign(campaignId, updatedCampaign);
      }
    } catch (err) {
      setUpdateError(err);
    } finally {
      setIsUpdating(false);
    }
  }, [pricingId, campaignId, updateCampaign]);

  return {
    isUpdating,
    error,
    updateCampaignBudget,
  };
};

export default useEditCampaignBudget;
