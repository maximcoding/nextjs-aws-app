import { useNavigation } from '@react-navigation/native';
import { useEffect, useState } from 'react';

import { useStatistics } from '../../shared/context/StatisticsContext';
import { useUserProfile } from '../../shared/context/UserProfileContext';
import useApi from '../../shared/hooks/useApi.hook';
import { RootStackNavigation } from '../../types/navigation';
import analyticsProvider from '../../utils/analyticsProvider';
import api from '../../utils/api/api';

const useDashboard = () => {
  const { getUser, getCampaigns } = useApi();
  const { navigate } = useNavigation<RootStackNavigation>();
  const {
    setUserProfile,
    setSelectedGroupId,
    selectedGroupId,
    setCampaigns,
    refreshStores,
    setSelectedStoreId,
  } = useUserProfile();

  const {
    setCampaignsStatistics,
    setIsFetching: setIsFetchingStatistics,
    isFetching: isFetchingStatistics,
  } = useStatistics();

  const [isLoadingUserDetails, setIsLoadingUserDetails] =
    useState<boolean>(true);
  const [isLoadingCampaigns, setIsLoadingCampaigns] = useState<boolean>(true);
  const [canFetchStatistics, setCanFetchStatistics] = useState<boolean>(false);
  const [areStoresFetched, setAreStoresFetched] = useState<boolean>(false);

  // fetch logged user information and redirect to terms if required
  useEffect(() => {
    const fetchUserDetails = async () => {
      setIsLoadingUserDetails(true);
      const userDetails = await getUser();
      if (!userDetails) {
        setIsLoadingUserDetails(false);
        return;
      }

      setUserProfile({
        firstName: userDetails.firstName,
        lastName: userDetails.lastName,
        email: userDetails.email,
        phoneNumber: userDetails.phoneNumber,
        termsAccepted: userDetails.termsAccepted,
        stripeId: userDetails.stripeId,
        groups: userDetails.groups || [],
        countryCode: userDetails.countryCode || null,
      });

      if (!userDetails.termsAccepted) {
        setIsLoadingUserDetails(false);
        navigate('SignUp', { redirectToTerms: true });
        return;
      }

      await analyticsProvider.screenView('Dashboard');
      await analyticsProvider.onSignIn(userDetails.id);

      setIsLoadingUserDetails(false);
    };

    fetchUserDetails();
  }, [getUser, navigate, setUserProfile, refreshStores, selectedGroupId]);

  useEffect(() => {
    const setGroup = async () => {
      if (selectedGroupId) {
        setAreStoresFetched(true);
        return;
      }
      const userDetails = await getUser();

      if (!userDetails) {
        setIsLoadingUserDetails(false);
        return;
      }

      const { groups } = userDetails;
      if (groups?.length) {
        const [firstGroup] = groups;
        setSelectedGroupId(firstGroup.id);

        const { success: isRefreshed } = await refreshStores({
          passedGroupId: firstGroup.id,
        });
        if (isRefreshed) {
          setAreStoresFetched(true);
        }
      } else {
        setAreStoresFetched(true);
      }
    };
    setGroup();
    // set default group -> first one, later it should be managed by user only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const refreshStoresOnGroupChange = async () => {
      if (!selectedGroupId) {
        return;
      }
      const { stores: updatedStores } = await refreshStores();

      const [store] = updatedStores;
      setSelectedStoreId(store?.id || null);
    };

    refreshStoresOnGroupChange();

    // we do not want to retrigger this on store change but only on selectedGroupId change
    // when group changes then set store to the first one or null
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedGroupId]);

  // set can fetch statistic to true when stores are fetched but are empty
  useEffect(() => {
    if (areStoresFetched && !canFetchStatistics) {
      setCanFetchStatistics(true);
    }
  }, [areStoresFetched, canFetchStatistics]);

  // fetch campaigns
  useEffect(() => {
    if (!selectedGroupId) {
      setIsLoadingCampaigns(false);
      return;
    }

    const fetchCampaigns = async () => {
      setIsLoadingCampaigns(true);

      const campaigns = await getCampaigns(selectedGroupId);

      if (campaigns) {
        setCampaigns(campaigns);
      }

      setIsLoadingCampaigns(false);
    };

    fetchCampaigns();
  }, [selectedGroupId, getCampaigns, setCampaigns]);

  // fetch statistics
  useEffect(() => {
    if (!canFetchStatistics) {
      return;
    }
    if (!selectedGroupId) {
      setCampaignsStatistics([]);
      setIsFetchingStatistics(false);
      return;
    }

    const fetchData = async () => {
      setIsFetchingStatistics(true);

      const fetchedStatistics = await api.getGroupStatistics(selectedGroupId);

      if (fetchedStatistics && fetchedStatistics.length) {
        setCampaignsStatistics(fetchedStatistics);
      }

      setIsFetchingStatistics(false);
    };

    fetchData();
  }, [
    selectedGroupId,
    setCampaignsStatistics,
    setIsFetchingStatistics,
    canFetchStatistics,
  ]);

  return {
    isLoading:
      isLoadingUserDetails ||
      isLoadingCampaigns ||
      isFetchingStatistics ||
      !canFetchStatistics,
  };
};

export default useDashboard;
