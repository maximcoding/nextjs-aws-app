import { useCallback, useState } from 'react';

import {
  AddStoreParams,
  ApiAction,
  CreateCampaignParams,
  GroupId,
  UpdateUserParams,
} from '../../types/api';
import { TranslationId } from '../../types/translations';
import api from '../../utils/api/api';

const useApi = () => {
  const [error, setError] = useState<
    Partial<Record<ApiAction, TranslationId | null>>
  >({});
  const setApiError = useCallback(
    (apiAction: ApiAction, errorMessage: TranslationId | null) =>
      setError((prevState) => ({ ...prevState, [apiAction]: errorMessage })),
    []
  );

  const [isLoading, setIsLoading] = useState<
    Partial<Record<ApiAction, boolean>>
  >({});
  const setIsApiLoading = useCallback(
    (apiAction: ApiAction, isApiLoading: boolean) =>
      setIsLoading((prevState) => ({
        ...prevState,
        [apiAction]: isApiLoading,
      })),
    []
  );

  const updateUser = useCallback(
    async (params: UpdateUserParams) => {
      try {
        setApiError('updateUser', null);
        setIsApiLoading('updateUser', true);

        return await api.updateUser(params);
      } catch (err) {
        setApiError('updateUser', 'updateUser_errors_operationFailed');
      } finally {
        setIsApiLoading('updateUser', false);
      }
    },
    [setApiError, setIsApiLoading]
  );

  const getUser = useCallback(async () => api.getUser(), []);

  const addFacebookToken = useCallback(
    async ({
      accessToken,
      userId,
      groupId,
    }: {
      accessToken: string;
      userId: string;
      groupId?: string;
    }) => api.addFacebookToken({ accessToken, userId, groupId }),
    []
  );

  const addInstagramToken = useCallback(
    async ({
      accessToken,
      userId,
      groupId,
    }: {
      accessToken: string;
      userId: string;
      groupId?: string;
    }) => api.addInstagramToken({ accessToken, userId, groupId }),
    []
  );

  const getSocialContent = useCallback(
    async (
      groupId: string,
      { fbNextUrl, igNextUrl }: { fbNextUrl: string; igNextUrl: string }
    ) => api.getSocialContent(groupId, { fbNextUrl, igNextUrl }),
    []
  );

  const getCsrpCode = useCallback(
    async (groupId: string) => api.getCsrpCode(groupId),
    []
  );

  const getSquareStoresLocations = useCallback(
    async (storeId: string) => api.getSquareStoresLocations(storeId),
    []
  );

  const updateStoreLocationId = useCallback(
    async (storeId: string, locationId: string) =>
      api.updateStoreLocationId(storeId, locationId),
    []
  );

  const getStores = useCallback(
    async (groupId: string) => api.getStores(groupId),
    []
  );

  const addStore = useCallback(
    async (params: AddStoreParams) => {
      const apiAction = 'addStore';

      try {
        setIsApiLoading(apiAction, true);
        setApiError(apiAction, null);

        return await api[apiAction](params);
      } catch (err) {
        setApiError(apiAction, 'addStore_errors_operationFailed');
      } finally {
        setIsApiLoading(apiAction, false);
      }
    },
    [setApiError, setIsApiLoading]
  );

  const getBudgetOptions = useCallback(async () => api.getBudgetOptions(), []);

  const setUpPaymentMethod = useCallback(
    async () => api.setUpPaymentMethod(),
    []
  );

  const getPaymentMethods = useCallback(
    async (stripeId: string) => api.getPaymentMethods(stripeId),
    []
  );

  const createCampaign = useCallback(
    async (params: CreateCampaignParams) => {
      try {
        setIsApiLoading('createCampaign', true);
        setApiError('createCampaign', null);

        return await api.createCampaign(params);
      } catch (err) {
        setApiError('createCampaign', 'createCampaign_errors_operationFailed');
      } finally {
        setIsApiLoading('createCampaign', false);
      }
    },
    [setApiError, setIsApiLoading]
  );

  const getStoreLocation = useCallback(
    async (storeId: string) => api.getStoreLocation(storeId),
    []
  );

  const getCampaigns = useCallback(
    async (groupId: GroupId) => {
      try {
        setIsApiLoading('getCampaigns', true);
        setApiError('getCampaigns', null);

        return await api.getCampaigns(groupId);
      } catch (err) {
        setApiError('getCampaigns', 'getCampaigns_errors_operationFailed');
      } finally {
        setIsApiLoading('getCampaigns', false);
      }
    },
    [setApiError, setIsApiLoading]
  );

  const pauseCampaign = useCallback(
    async (campaignId: string) => {
      try {
        setIsApiLoading('pauseCampaign', true);
        setApiError('pauseCampaign', null);

        return await api.pauseCampaign(campaignId);
      } catch (err) {
        setApiError('pauseCampaign', 'pauseCampaign_errors_operationFailed');
      } finally {
        setIsApiLoading('pauseCampaign', false);
      }
    },
    [setIsApiLoading, setApiError]
  );

  const deleteUser = useCallback(async () => {
    try {
      setIsApiLoading('deleteUser', true);
      setApiError('deleteUser', null);

      return await api.deleteUser();
    } catch (err) {
      setApiError('deleteUser', 'deleteAccount_errors_operationFailed');
    } finally {
      setIsApiLoading('deleteUser', false);
    }
  }, [setIsApiLoading, setApiError]);

  const getCampaignCommitmentOptions = useCallback(
    async () => api.getCampaignCommitmentOptions(),
    []
  );

  return {
    error,
    isLoading,
    updateUser,
    getUser,
    addFacebookToken,
    addInstagramToken,
    getSocialContent,
    getCsrpCode,
    getSquareStoresLocations,
    updateStoreLocationId,
    getStores,
    addStore,
    getBudgetOptions,
    setUpPaymentMethod,
    getPaymentMethods,
    createCampaign,
    getStoreLocation,
    getCampaigns,
    pauseCampaign,
    deleteUser,
    getCampaignCommitmentOptions,
  };
};

export default useApi;
