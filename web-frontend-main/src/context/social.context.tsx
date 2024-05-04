import { createContext, ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import {
  ContentResponse,
  Group,
  GroupId,
  Social,
  SocialContent,
  SocialPage,
  SocialType,
} from '@/src/types/api';
import { useFacebook } from 'react-facebook';
import useApi from '@/src/hooks/useApi';
import { useUserProfileContext } from '@/src/hooks/useUserProfileContext.hook';
import { appLocalStorage } from '@/src/utils/localStorage';

export enum FacebookStatus {
  connected = 'connected',
  unknown = 'unknown',
}

interface SocialProviderProps {
  children: ReactNode;
}

const FACEBOOK_LOGIN_PERMISSIONS = [
  'pages_read_engagement',
  'pages_read_user_content',
  'ads_management',
  'business_management',
  'pages_show_list',
];
const INSTAGRAM_LOGIN_PERMISSIONS = ['instagram_basic', 'pages_show_list'];

interface ISocialState {
  facebookApi: any;
  isFacebookLoading: boolean;
  isFacebookConnected: boolean;
  isInstagramLoading: boolean;
  isInstagramConnected: boolean;
  socialPages: SocialPage[];
  socials: Social[];
  selectedSocialPage: SocialPage | null;
  selectedSocial: Social | null;
  socialContentList: SocialContent[] | null;
  selectedSocialPosts: SocialContent[];
}

type SocialContextType = {
  signInFacebook: () => Promise<any>;
  signOutFacebook: () => Promise<any>;
  setSocialDetails: (pageId: string) => Promise<any>;
  fetchSocialPages: () => Promise<any>;
  fetchSocialContent: () => Promise<any>;
  isFacebookLoading: boolean;
  isFacebookConnected: boolean;
  isInstagramLoading: boolean;
  isInstagramConnected: boolean;
  socialPages: SocialPage[];
  selectedSocialPage: SocialPage | null;
  socials: Social[];
  selectedSocial: Social | null;
  socialContentList: SocialContent[] | null;
  setSelectedSocialPosts: (selected: SocialContent[]) => any;
  selectedSocialPosts: SocialContent[];
  cleanPreviousCampaignData: () => void;
};

interface SocialProviderProps {
  children: ReactNode;
}

export const SocialContext = createContext<SocialContextType | undefined>(undefined);
export const SocialProvider = ({ children }: SocialProviderProps) => {
  const { isLoading, init } = useFacebook();
  const { addFacebookToken, getSocialPages, setSocialPage, getSocialContent } = useApi();
  const { selectedGroup, isUserProfileLoaded, setDefaultGroup, addGroup } = useUserProfileContext();
  const [state, setState] = useState<ISocialState>({
    facebookApi: null,
    isFacebookLoading: true,
    isFacebookConnected: false,
    isInstagramLoading: true,
    isInstagramConnected: false,
    socialPages: [],
    selectedSocialPage: null,
    selectedSocial: null,
    socialContentList: null,
    socials: [],
    selectedSocialPosts: [],
  });

  const signInFacebook = useCallback(async () => {
    if (state.isFacebookConnected) {
      return;
    }
    try {
      const { authResponse } = await state.facebookApi.login({
        scope: FACEBOOK_LOGIN_PERMISSIONS,
      });
      const { accessToken, userID } = authResponse;
      setIsFacebookLoading(true);
      const response = await addFacebookToken({ accessToken, userId: userID });
      addGroup(response as Group);
      setDefaultGroup(response as Group);
      setIsFacebookLoading(false);
      setState((prevState) => ({ ...prevState, isFacebookConnected: true }));
      // const socials = response?.socials as Social[];
      // setSocialConnected(socials);
      // const FB = await state.api.getFB();
      // FB.api('/me/accounts', 'get', { fields: ['id', 'name', 'access_token' }, ({ data }: any) => { })
    } catch (err: any) {
      console.log(err.message);
    }
  }, [addFacebookToken, setDefaultGroup, state]);

  const signOutFacebook = useCallback(async () => {
    if (!state.isFacebookConnected) {
      return;
    }
    try {
      setState((prevState) => ({ ...prevState, isFacebookLoading: true }));
      await state.facebookApi.logout(() => console.log('User logged out'));
      setState((prevState) => ({
        ...prevState,
        isFacebookConnected: false,
      }));
      setIsFacebookLoading(false);
    } catch (err) {
      console.error('facebook logout', err);
    }
  }, [state.facebookApi, state.isFacebookConnected]);

  const fetchSocialPages = useCallback(async () => {
    if (selectedGroup && state.selectedSocial) {
      setIsFacebookLoading(true);
      const selectedSocial = state?.selectedSocial;
      const socialData = selectedSocial?.socialData;
      if (selectedSocial) {
        const socialPages = (await getSocialPages(
          selectedGroup.id,
          selectedSocial.id
        )) as SocialPage[];
        let selectedSocialPageWithAddress: SocialPage | null | undefined = null;
        if (socialData) {
          selectedSocialPageWithAddress = socialPages?.find(
            (socialPage: SocialPage) => socialPage.pageId === socialData.pageId
          );
        }
        setState((prevState) => ({
          ...prevState,
          socialPages: socialPages || [],
          selectedSocialPage: selectedSocialPageWithAddress || null,
        }));
      }
    }
    setIsFacebookLoading(false);
  }, [selectedGroup, state.selectedSocial]);

  const setSelectedSocialDetails = useCallback((socials?: Social[]) => {
    setIsFacebookLoading(true);
    const selectedSocial = socials?.find((social) => social.type === SocialType.Facebook);
    setState((prevState) => ({
      ...prevState,
      selectedSocial: selectedSocial || null,
      selectedSocialPage: selectedSocial?.socialData || null,
      isFacebookConnected: !!selectedSocial,
    }));
    setIsFacebookLoading(false);
  }, []);

  const fetchSocialContent = useCallback(async () => {
    setIsFacebookLoading(true);
    if (!selectedGroup?.id) {
      return;
    }
    const social = await getSocialContent(selectedGroup.id, { fbNextUrl: '', igNextUrl: '' });
    if (social) {
      setState((prevState) => ({ ...prevState, socialContentList: social.content }));
    }
    setIsFacebookLoading(false);
  }, [selectedGroup, getSocialContent]);

  const setSocialConnected = (socials: Social[]) => {
    setState((prevState) => ({
      ...prevState,
      socials,
      isFacebookLoading: false,
      isFacebookConnected: !!socials?.length,
    }));
  };

  const setSelectedSocialPosts = useCallback((selectedSocialPosts: SocialContent[]) => {
    setState((prevState) => ({ ...prevState, selectedSocialPosts }));
    appLocalStorage.setItem('selectedSocialPosts', selectedSocialPosts);
  }, []);

  const setIsFacebookLoading = (value: boolean) =>
    setState((prevState) => ({ ...prevState, isFacebookLoading: value }));

  const setSocialDetails = useCallback(
    async (pageId: string) => {
      if (!state.selectedSocial || !selectedGroup) {
        return;
      }
      setIsFacebookLoading(true);
      const updatedGroup: Group = (await setSocialPage(
        selectedGroup.id,
        state.selectedSocial.id,
        pageId
      )) as Group;
      if (updatedGroup) {
        setDefaultGroup(updatedGroup);
        setSelectedSocialDetails(updatedGroup.socials);
        setIsFacebookLoading(false);
      }
    },
    [selectedGroup, setDefaultGroup, setSelectedSocialDetails, setSocialPage, state.selectedSocial]
  );

  const initialize = useCallback(async () => {
    try {
      const api = await init();
      if (api) {
        setState((prevState) => ({ ...prevState, facebookApi: api }));
        // const FB = await api.getFB();
        // FB.api(`/me?access_token=${userProfile.groups}`, 'get', { fields: ['id', 'name', 'access_token'] }, ({ data }: any) => {
        //   console.log('data', data);
        //   console.log('page access token', data[1].access_token);
        // });
      }
    } catch (err) {
      console.error('facebook init error', err);
    }
  }, [init]);

  useEffect(() => {
    setIsFacebookLoading(isLoading || !isUserProfileLoaded);
  }, [isUserProfileLoaded, isLoading, selectedGroup]);

  useEffect(() => {
    if (isLoading) {
      return;
    }
    initialize();
    // eslint-disable-next-line
  }, [isLoading]);

  useEffect(() => {
    const socials = selectedGroup?.socials || [];
    setSocialConnected(socials);
  }, [selectedGroup]);

  useEffect(() => {
    if (state?.socials?.length) {
      setSelectedSocialDetails(state.socials);
      const items = appLocalStorage.getItem('selectedSocialPosts');
      setSelectedSocialPosts(items);
    }
  }, [setSelectedSocialDetails, setSelectedSocialPosts, state.socials]);

  const cleanPreviousCampaignData = useCallback(() => {
    // appLocalStorage.removeItem('selectedPos');
    appLocalStorage.removeItem('selectedSocialPosts');
  }, []);

  const memorizied = useMemo(
    () => ({
      signInFacebook,
      signOutFacebook,
      setSocialDetails,
      fetchSocialPages,
      fetchSocialContent,
      setSelectedSocialPosts,
      cleanPreviousCampaignData,
      ...state,
    }),
    [
      fetchSocialContent,
      fetchSocialPages,
      setSocialDetails,
      signInFacebook,
      signOutFacebook,
      setSelectedSocialPosts,
      cleanPreviousCampaignData,
      state,
    ]
  );
  return <SocialContext.Provider value={memorizied}>{children}</SocialContext.Provider>;
};
