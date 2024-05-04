import { createContext, ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import { Campaign, Group, GroupId, PosConfig, IStore, IStoreLocation } from 'src/types/api';
import useApi from '@/src/hooks/useApi';
import api from '@/src/utils/api/api';
import { appLocalStorage } from '@/src/utils/localStorage';
import { useRouter } from 'next/router';
import { PATH_AUTH } from '@/src/routes/paths';

export type UserProfile = {
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  phoneNumber?: string;
  termsAccepted?: boolean;
  stripeId?: string | null;
  groups: Group[];
  countryCode: string | null;
};

export type UserProfileStore = {
  id: string;
  type?: string;
  name?: string;
  avatar?: string;
  address?: IStoreLocation;
  isManuallyConnected?: boolean;
};

export interface ISelectedPos {
  pos?: string;
  posImageUrl?: string;
}

type UserProfileContextType = {
  isUserProfileLoaded: boolean;
  isGroupSelected: boolean;
  isCampaignsLoaded: boolean;
  isStoresLoaded: boolean;
  // profile
  fetchUserProfile: () => Promise<any>;
  userProfile: UserProfile;
  resetUserProfile: () => void;
  // groups
  selectedGroup: Group | null;
  updateGroup: (group: Group) => void;
  // stores
  stores: Array<UserProfileStore>;
  setStores: (value: Array<UserProfileStore>) => void;
  fetchStoresByGroupId: (groupId: GroupId) => Promise<void>;
  addStore: (value: UserProfileStore) => void;
  updateStore: (value: IStore) => void;
  selectedStore: UserProfileStore | null;
  setSelectedStore: (store: IStore) => any;
  //
  fetchCampaignsByGroupId: (groupId: GroupId) => Promise<Array<Campaign> | void>;
  setIsCampaignsLoaded: (value: boolean) => void;
  campaigns: Array<Campaign>;
  setCampaigns: (value: Array<Campaign>) => void;
  addCampaign: (value: Campaign) => void;
  updateCampaign: (id: string, value: Partial<Campaign>) => void;
  // pos
  posConfig: Array<PosConfig>;
  setPosConfig: (value: Array<PosConfig>) => void;
  selectedPos: ISelectedPos | null;
  setSelectedPos: (value: ISelectedPos) => void;
  setDefaultGroup: (group?: Group) => void;
  addGroup: (group: Group) => void;
};

interface UserProfileProviderProps {
  children: ReactNode;
}

const INITIAL_USER_PROFILE_STATE = {
  firstName: '',
  lastName: '',
  email: '',
  phoneNumber: '',
  termsAccepted: false,
  stripeId: null,
  groups: [],
  countryCode: null,
};

export const UserProfileContext = createContext<UserProfileContextType | undefined>(undefined);
export const UserProfileProvider = ({ children }: UserProfileProviderProps) => {
  const { push } = useRouter();
  const { getStoresByGroupId, getCampaignsByGroupId, getPosConfig } = useApi();
  const [isUserProfileLoaded, setIsUserProfileLoaded] = useState(false);
  const [isGroupSelected, setIsGroupSelected] = useState(false);
  //
  const [isCampaignsLoaded, setIsCampaignsLoaded] = useState(false);
  const [isStoresLoaded, setIsStoresLoaded] = useState(false);
  //
  const [isPosLoaded, setIsPosLoaded] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile>(INITIAL_USER_PROFILE_STATE);
  //
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const [stores, setStores] = useState<Array<UserProfileStore>>([]);
  //
  const [selectedStore, setSelectedStore] = useState<UserProfileStore | null>(null);
  const [campaigns, setCampaigns] = useState<Array<Campaign>>([]);
  //
  const [posConfig, setPosConfig] = useState<Array<PosConfig>>([]);
  const [selectedPos, setSelectedPos] = useState<ISelectedPos | null>(null);

  const resetUserProfile = useCallback(() => {
    setUserProfile(INITIAL_USER_PROFILE_STATE);
    setCampaigns([]);
    setStores([]);
    setPosConfig([]);
    setSelectedGroup(null);
    setSelectedStore(null);
    setIsStoresLoaded(false);
    setIsUserProfileLoaded(false);
    setIsGroupSelected(false);
    setIsCampaignsLoaded(false);
    setIsPosLoaded(false);
  }, []);

  const addGroup = useCallback((group: Group) => {
    const found = userProfile?.groups?.find((g) => g.id === group?.id);
    if (!found && group) {
      const updatedGroups = [...userProfile?.groups, group];
      setUserProfile({ ...userProfile, groups: updatedGroups });
    }
  }, []);

  const setDefaultGroup = useCallback((group?: Group) => {
    setSelectedGroup(group || null);
    setIsGroupSelected(true);
  }, []);

  const deleteCookie = () =>
    document.cookie.split(';').forEach((c) => {
      document.cookie = c
        .replace(/^ +/, '')
        .replace(/=.*/, `=;expires=${new Date().toUTCString()};path=/`);
    });

  const fetchUserProfile = useCallback(async () => {
    const user = await api.getUser();
    if (!user) {
      deleteCookie();
      appLocalStorage.clear();
      push(PATH_AUTH.login);
      return;
    }
    setUserProfile({
      ...userProfile,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phoneNumber: user.phoneNumber,
      termsAccepted: user.termsAccepted,
      stripeId: user.stripeId,
      groups: user.groups || [],
      countryCode: user.countryCode || null,
    });
    appLocalStorage.setItem('fetchUserProfile', userProfile);
    setIsUserProfileLoaded(true);

    const [firstGroup] = user.groups || [];
    if (!firstGroup) {
      console.warn('user has no groups / businesses');
      return;
    }
    setDefaultGroup(firstGroup);
  }, [push, setDefaultGroup, userProfile]);

  const updateGroup = useCallback(
    (group: Group) => {
      const userGroups = [...userProfile.groups.filter(({ id }) => id !== group.id), group];
      return setUserProfile((prevState) => ({ ...prevState, groups: userGroups }));
    },
    [userProfile]
  );

  const findSelectedGroup = useMemo(
    () => userProfile.groups.find((group) => group.id === selectedGroup?.id) || null,
    [userProfile, selectedGroup]
  );

  const fetchCampaignsByGroupId = useCallback(
    async (groupId: GroupId) => {
      const data = await getCampaignsByGroupId(groupId);
      setCampaigns(data as Campaign[]);
      setIsCampaignsLoaded(true);
    },
    [getCampaignsByGroupId]
  );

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

  const findSelectedStore = useMemo(
    () => stores.find((store) => store.id === selectedStore?.id) || null,
    [stores, selectedStore]
  );

  const addStore = useCallback(
    (value: UserProfileStore) => setStores((prevState) => [...prevState, value]),
    []
  );

  const updateStore = useCallback(
    (store: IStore) => {
      const newStores = [...stores.filter(({ id }) => id !== store.id)];
      setStores(newStores);
    },
    [stores, setStores]
  );

  const fetchStoresByGroupId = useCallback(
    async (groupId: GroupId) => {
      let fetchedStores: Array<IStore> | void = [];
      try {
        fetchedStores = await getStoresByGroupId(groupId || (selectedGroup?.id as GroupId));
        const foundGroup = userProfile.groups.find((g: Group) => g.id === groupId);
        setDefaultGroup(foundGroup);
      } catch (e) {
        console.error('user profile has no groups', e);
      }
      const newStores =
        fetchedStores?.map((store) => ({
          id: store.id,
          type: store.pos?.type,
          name: store.name,
          address: store.address,
          isManuallyConnected: store.pos?.isManuallyConnected || false,
        })) || [];
      setSelectedStore(newStores[0]);
      setStores(newStores);
      setIsStoresLoaded(true);
    },
    [getStoresByGroupId, selectedGroup?.id, setDefaultGroup, userProfile.groups]
  );

  useEffect(() => {
    if (isStoresLoaded || !selectedGroup) {
      return;
    }
    fetchStoresByGroupId(selectedGroup.id);
  }, [selectedGroup, isStoresLoaded, fetchStoresByGroupId]);

  // cleanup hook
  useEffect(() => {
    return () => resetUserProfile();
  }, [resetUserProfile]);

  useEffect(() => {
    fetchUserProfile();
    // eslint-disable-next-line
  }, []);

  useEffect(() => {
    const fetchPosConfig = async () => {
      const countryCode = 'IL';
      if (!countryCode) {
        return;
      }
      if (posConfig.length) {
        return;
      }
      setIsUserProfileLoaded(false);
      try {
        const result = await getPosConfig(countryCode || '');
        setPosConfig(result);
      } catch (error) {
        console.error('fetch pos error', error);
      } finally {
        setIsUserProfileLoaded(true);
      }
    };
    if (!posConfig.length) {
      fetchPosConfig();
    }
  }, [getPosConfig, posConfig.length, userProfile]);

  const setDefaultStore: Function = useCallback(() => {
    const defaultStore = stores[0];
    if (!selectedStore && defaultStore) {
      setSelectedStore(defaultStore);
    }
  }, [selectedStore, stores]);
  const setDefaultPos: Function = useCallback(() => {
    const defaultPos = posConfig?.find((pos) => pos.key === selectedStore?.type);
    if (!selectedPos && defaultPos && selectedStore) {
      setSelectedPos({ pos: selectedStore.type, posImageUrl: defaultPos.icon });
    }
  }, [posConfig, selectedPos, selectedStore]);

  useEffect(() => {
    setDefaultStore();
    setDefaultPos();
  }, [posConfig, selectedStore, setDefaultPos, setDefaultStore]);

  const memorizedValues = useMemo(
    () => ({
      isUserProfileLoaded,
      isGroupSelected,
      isCampaignsLoaded,
      isStoresLoaded,
      fetchUserProfile,
      fetchCampaignsByGroupId,
      userProfile,
      resetUserProfile,
      selectedGroup,
      stores,
      setStores,
      addStore,
      updateStore,
      selectedStore,
      campaigns,
      setCampaigns,
      addCampaign,
      updateCampaign,
      updateGroup,
      posConfig,
      setPosConfig,
      fetchStoresByGroupId,
      selectedPos,
      setSelectedPos,
      setDefaultGroup,
      addGroup,
      setSelectedStore,
      setIsCampaignsLoaded,
    }),
    [
      isUserProfileLoaded,
      isGroupSelected,
      isCampaignsLoaded,
      isStoresLoaded,
      fetchUserProfile,
      fetchCampaignsByGroupId,
      userProfile,
      resetUserProfile,
      selectedGroup,
      stores,
      setStores,
      addStore,
      updateStore,
      selectedStore,
      fetchStoresByGroupId,
      campaigns,
      addCampaign,
      updateCampaign,
      updateGroup,
      posConfig,
      setPosConfig,
      selectedPos,
      setSelectedPos,
      setDefaultGroup,
      addGroup,
      setSelectedStore,
      setIsCampaignsLoaded,
    ]
  );
  return (
    <UserProfileContext.Provider value={memorizedValues}>{children}</UserProfileContext.Provider>
  );
};
