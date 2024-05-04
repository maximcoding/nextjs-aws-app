import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';

import {
  Campaign,
  Group,
  PaymentMethod,
  PosConfig,
  Store,
  StoreLocation,
  User,
} from '../../types/api';
import api from '../../utils/api/api';
import { fromStoreToUserProfileStore } from '../../utils/social/mappers';
import usePosConfig from '../hooks/usePosConfig.hook';

export type UserProfile = {
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  phoneNumber: string | null;
  termsAccepted: boolean | null;
  stripeId: string | null;
  groups: Array<Group>;
  paymentMethods: Array<PaymentMethod>;
  countryCode: string | null;
};

export type UserProfileStore = {
  id: string;
  type?: string;
  name?: string;
  avatar?: string;
  address?: StoreLocation;
  isManuallyConnected: boolean;
};

type UserProfileContext = {
  userProfile: UserProfile;
  setUserProfile: (value: Partial<UserProfile>) => void;
  refreshUser: () => Promise<User | null>;
  selectedGroupId: string | null;
  selectedGroup: Group | null;
  setSelectedGroupId: (value: string | null) => void;
  stores: Array<UserProfileStore>;
  setStores: (value: Array<UserProfileStore>) => void;
  addStore: (value: UserProfileStore) => void;
  updateStore: (value: Store) => void;
  selectedStore: UserProfileStore | null;
  selectedStoreId: string | null;
  setSelectedStoreId: (value: string | null) => void;
  campaigns: Array<Campaign>;
  setCampaigns: (value: Array<Campaign>) => void;
  addCampaign: (value: Campaign) => void;
  updateCampaign: (id: string, value: Partial<Campaign>) => void;
  resetUserProfile: () => void;
  updateGroup: (group: Group) => void;
  posConfig: Array<PosConfig>;
  isLoading: boolean;
  refreshStores: (data?: {
    passedGroupId?: string;
    selectFirstStore?: boolean;
  }) => Promise<{ success: boolean; stores: UserProfileStore[] }>;
  refreshingStores: boolean;
};

interface UserProfileProviderProps {
  children: React.ReactNode;
}

const UserProfileContext = createContext<UserProfileContext | undefined>(
  undefined
);

const initialUserProfileState = {
  firstName: null,
  lastName: null,
  email: null,
  phoneNumber: null,
  termsAccepted: null,
  stripeId: null,
  groups: [],
  paymentMethods: [],
  countryCode: null,
};

const UserProfileProvider = ({ children }: UserProfileProviderProps) => {
  const [userProfile, setUserProfile] = useState<UserProfile>(
    initialUserProfileState
  );

  const {
    posConfig,
    setPosConfig,
    isLoading: isPosConfigLoading,
  } = usePosConfig({
    countryCode: userProfile.countryCode,
  });

  const handleSetUserProfile = useCallback((value: Partial<UserProfile>) => {
    return setUserProfile((prevState) => ({ ...prevState, ...value }));
  }, []);

  const refreshUser = async () => {
    const user = await api.getUser();

    if (!user) {
      return null;
    }

    handleSetUserProfile({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phoneNumber: user.phoneNumber,
      termsAccepted: user.termsAccepted,
      stripeId: user.stripeId,
      groups: user.groups || [],
      countryCode: user.countryCode || null,
    });

    return user;
  };

  const [campaigns, setCampaigns] = useState<Array<Campaign>>([]);
  const addCampaign = useCallback(
    (value: Campaign) => setCampaigns((prevState) => [...prevState, value]),
    []
  );
  const updateCampaign = useCallback(
    (id: string, value: Partial<Campaign>) => {
      const editedCampaigns = campaigns.map((campaign) =>
        campaign.id === id ? { ...campaign, ...value } : campaign
      );

      setCampaigns(editedCampaigns);
    },
    [campaigns]
  );

  // GROUPS
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const updateGroup = useCallback(
    (group: Group) => {
      const userGroups = [
        ...userProfile.groups.filter(({ id }) => id !== group.id),
        group,
      ];
      handleSetUserProfile({ groups: userGroups });
    },
    [handleSetUserProfile, userProfile]
  );

  const selectedGroup = useMemo(
    () =>
      userProfile.groups.find((group) => group.id === selectedGroupId) || null,
    [userProfile.groups, selectedGroupId]
  );

  // STORES

  const [stores, setStores] = useState<Array<UserProfileStore>>([]);
  const [selectedStoreId, setSelectedStoreId] = useState<string | null>(null);
  const [refreshingStores, setRefreshingStores] = useState(false);

  const addStore = useCallback(
    (value: UserProfileStore) =>
      setStores((prevState) => [...prevState, value]),
    []
  );

  const updateStore = useCallback(
    (store: Store) => {
      const newStores = [
        ...stores.filter(({ id }) => id !== store.id),
        fromStoreToUserProfileStore(store),
      ];
      setStores(newStores);
    },
    [stores, setStores]
  );

  const refreshStores = useCallback(
    async ({
      passedGroupId,
      selectFirstStore,
    }: { passedGroupId?: string; selectFirstStore?: boolean } = {}) => {
      const groupId = passedGroupId ?? selectedGroupId;
      if (!groupId) {
        return { success: false, stores: [] };
      }

      setRefreshingStores(true);

      const fetchedStores = await api.getStores(groupId);

      setRefreshingStores(false);

      if (Array.isArray(fetchedStores)) {
        const newStores = fetchedStores.map((store) => ({
          id: store.id,
          type: store.pos?.type,
          name: store.name,
          address: store.address,
          isManuallyConnected: store.pos?.isManuallyConnected || false,
        }));

        setStores(newStores);

        // helpful during store deletion
        if (selectFirstStore) {
          setSelectedStoreId(newStores[0].id);
        }

        return { success: true, stores: newStores };
      }

      // we don't have stores at all - should reset selected store ID
      setSelectedStoreId(null);

      return { success: true, stores: [] };
    },
    [selectedGroupId]
  );

  const selectedStore = useMemo(
    () => stores.find((store) => store.id === selectedStoreId) || null,
    [stores, selectedStoreId]
  );

  const resetUserProfile = useCallback(() => {
    setUserProfile(initialUserProfileState);
    setCampaigns([]);
    setStores([]);
    setPosConfig([]);
    setSelectedGroupId(null);
    setSelectedStoreId(null);
  }, [setPosConfig]);

  return (
    <UserProfileContext.Provider
      value={{
        userProfile,
        setUserProfile: handleSetUserProfile,
        refreshUser,
        selectedGroupId,
        setSelectedGroupId,
        selectedStoreId,
        setSelectedStoreId,
        campaigns,
        setCampaigns,
        addCampaign,
        updateCampaign,
        stores,
        setStores,
        addStore,
        updateStore,
        resetUserProfile,
        selectedStore,
        selectedGroup,
        updateGroup,
        refreshStores,
        posConfig,
        isLoading: isPosConfigLoading,
        refreshingStores,
      }}
    >
      {children}
    </UserProfileContext.Provider>
  );
};

const useUserProfile = () => {
  const context = useContext(UserProfileContext);

  if (context === undefined) {
    throw new Error('useUserProfile must be used within a UserProfileProvider');
  }

  return context;
};

export { UserProfileProvider, useUserProfile };
