/* eslint-disable */
import { useState, useCallback } from 'react';
import api from '../utils/api/api';
import {
  ApiAction,
  UpdateUserParams,
  GroupId,
  AddStoreParams,
  CreateCampaignParams,
} from '../types/api';
import { TranslationId } from '../types/translations';
import { appLocalStorage } from '@/src/utils/localStorage';

type ApiParams = {
  onTermsAcceptedSuccess: () => void;
};
const useApi = (apiParams?: ApiParams) => {
  const [error, setError] = useState<Partial<Record<ApiAction, TranslationId | null>>>({});
  const [termsAccepted, setTermsAccepted] = useState(appLocalStorage.getItem('termsAccepted'));
  const setApiError = useCallback(
    (apiAction: ApiAction, errorMessage: TranslationId | null) =>
      setError((prevState) => ({ ...prevState, [apiAction]: errorMessage })),
    []
  );
  const getCsrpCode = useCallback(async (groupId: GroupId) => api.getCsrpCode(groupId), []);
  const [isLoading, setIsLoading] = useState<Partial<Record<ApiAction, boolean>>>({});
  const setIsApiLoading = useCallback(
    (apiAction: ApiAction, isApiLoading: boolean) =>
      setIsLoading((prevState) => ({ ...prevState, [apiAction]: isApiLoading })),
    []
  );
  const updateUser = useCallback(
    async (params: UpdateUserParams) => {
      try {
        setApiError('updateUser', null);
        setIsApiLoading('updateUser', true);

        try {
          const res = await api.updateUser(params);
        } catch (err) {
          console.log('updateUser error', err);
        }
        if (apiParams?.onTermsAcceptedSuccess) {
          apiParams.onTermsAcceptedSuccess();
          setTermsAccepted(true);
          appLocalStorage.setItem('termsAccepted', true);
        }
      } catch (err) {
        setApiError('updateUser', 'updateUser_errors_operationFailed');
      } finally {
        setIsApiLoading('updateUser', false);
      }
    },
    [setApiError, setIsApiLoading, apiParams]
  );
  const addFacebookToken = useCallback(async (data: any) => api.addFacebookToken(data), []);
  const addInstagramToken = useCallback(async (data: any) => api.addInstagramToken(data), []);
  const getUser = useCallback(async () => api.getUser(), []);
  const getStoresByGroupId = useCallback(async (groupId: GroupId) => api.getStores(groupId), []);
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
  const getCampaignsByGroupId = useCallback(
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
  const getSocialContent = useCallback(
    async (groupId: GroupId, { fbNextUrl, igNextUrl }: { fbNextUrl: string; igNextUrl: string }) =>
      api.getSocialContent(groupId, { fbNextUrl, igNextUrl }),
    []
  );

  const createCampaign = async (
    params: CreateCampaignParams,
    onCreateCampaignSuccess: (res: any) => any,
    onCreateCampaignError: (error: any) => any
  ) => {
    try {
      const res = await api.createCampaign(params);
      onCreateCampaignSuccess(res);
    } catch (err) {
      onCreateCampaignError(error);
    }
  };

  return {
    getPosConfig: api.getPosConfig,
    getSocialPages: api.getSocialPages,
    setSocialPage: api.setSocialPage,
    setUpPaymentMethod: api.setUpPaymentMethod,
    getPaymentMethods: api.getPaymentMethods,
    getBudgetOptions: api.getBudgetOptions,
    createCampaign,
    getCampaignCommitmentOptions: api.getCampaignCommitmentOptions,
    getSocialContent,
    addFacebookToken,
    addInstagramToken,
    getCsrpCode,
    updateUser,
    termsAccepted,
    getUser,
    getStoresByGroupId,
    addStore,
    getCampaignsByGroupId,
    isLoading,
    error,
  };
};

export default useApi;
