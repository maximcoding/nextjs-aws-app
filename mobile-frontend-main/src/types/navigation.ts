import { CompositeNavigationProp } from '@react-navigation/native';
import {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';

import { IntegrationType, PosConfig, SocialType } from './api';

export type RootStack = {
  SignIn: undefined;
  Dashboard: undefined;
  ResetPassword: undefined;
  SignUp:
    | { redirectToVerify?: boolean; redirectToTerms?: boolean; email?: string }
    | undefined;
  CreateCampaign?: {
    shouldResetGroupId?: boolean;
  };
  AccountDetails: undefined;
  EditCampaign: { campaignId: string };
  StoresSettings: undefined;
  SocialAssets: undefined;
  CreateGroup: undefined;
  WelcomePage: undefined;
  Intercom: undefined;
  GroupDetails: undefined;
};

export type RootStackNavigation = NativeStackNavigationProp<RootStack>;

export type SignUpProps = NativeStackScreenProps<RootStack, 'SignUp'>;
export type EditCampaignProps = NativeStackScreenProps<
  RootStack,
  'EditCampaign'
>;

export type ResetPasswordStack = {
  ResetPasswordSendCode: undefined;
  ResetPasswordVerifyCode: undefined;
  ResetPasswordChangePassword: undefined;
};

export type ResetPasswordStackNavigation =
  NativeStackNavigationProp<ResetPasswordStack>;

export type SignUpStack = {
  CreateAccount: undefined;
  VerifyAccount: undefined;
  Terms: undefined;
};

export type SignUpStackNavigation = NativeStackNavigationProp<SignUpStack>;

// TODO: Rename routes and components
export type CreateCampaignStack = {
  SocialPage?: {
    shouldResetGroupId?: boolean;
  };
  PageContent: undefined;
  StorePOS: undefined;
  StoreManualConnection:
    | {
        imageUri?: string;
        posType?: string;
      }
    | undefined;
  StorePushEventConnection: {
    imageUri: string;
    pos: PosConfig;
  };
  CampaignAudience: { storeId?: string } | undefined;
  SquareStoreLocation: { storeId?: string } | undefined;
  ChooseSocialPage: { socialId: string; socialType: SocialType };
  SelectStore: { posType: IntegrationType };
};

export type CreateCampaignStackNavigation =
  NativeStackNavigationProp<CreateCampaignStack>;

export type EditCampaignStack = {
  EditCampaignMain: undefined;
  EditCampaignContent: undefined;
};

export type EditCampaignStackNavigation =
  NativeStackNavigationProp<EditCampaignStack>;

export type SocialPageProps = NativeStackScreenProps<
  CreateCampaignStack,
  'SocialPage'
>;

export type StoreManualConnectionProps = NativeStackScreenProps<
  CreateCampaignStack,
  'StoreManualConnection'
>;
export type SquareStoreLocationProps = NativeStackScreenProps<
  CreateCampaignStack,
  'SquareStoreLocation'
>;
export type ChooseSocialPageProps = NativeStackScreenProps<
  CreateCampaignStack,
  'ChooseSocialPage'
>;
export type CampaignAudienceProps = NativeStackScreenProps<
  CreateCampaignStack,
  'CampaignAudience'
>;
export type StorePushEventConnectionProps = NativeStackScreenProps<
  CreateCampaignStack,
  'StorePushEventConnection'
>;

export type DashboardBottomTabStack = {
  Main: undefined;
  Campaigns: undefined;
  Profile: undefined;
  Newsletter: undefined;
};

export type DashboardBottomTabStackNavigation =
  NativeStackNavigationProp<DashboardBottomTabStack>;

export type CompositedStackNavigation = CompositeNavigationProp<
  RootStackNavigation,
  CompositeNavigationProp<
    ResetPasswordStackNavigation,
    CompositeNavigationProp<
      SignUpStackNavigation,
      CreateCampaignStackNavigation
    >
  >
>;

export type StoresSettingsStack = {
  StoresSettingsMain: undefined;
  CreateStore: { finishClover?: string } | undefined;
  StoreManualConnection: { imageUri?: string; posType?: string } | undefined;
  StoreCreated: { storeId?: string } | undefined;
  SquareStoreLocation: { storeId?: string } | undefined;
  StorePushEventConnection: { imageUri: string; pos: PosConfig };
  SelectStore: { posType: IntegrationType };
};

export type StoreCreatedProps = NativeStackScreenProps<
  StoresSettingsStack,
  'StoreCreated'
>;

export type StoreSettingsStackNavigation =
  NativeStackNavigationProp<StoresSettingsStack>;

export type CreateStoreProps = NativeStackScreenProps<
  StoresSettingsStack,
  'CreateStore'
>;

export type CreateStoreManualConnectionProps = NativeStackScreenProps<
  StoresSettingsStack,
  'StoreManualConnection'
>;

export type CreateStoreSquareStoreLocationProps = NativeStackScreenProps<
  StoresSettingsStack,
  'SquareStoreLocation'
>;

export type CreateStorePushEventConnectionProps = NativeStackScreenProps<
  StoresSettingsStack,
  'StorePushEventConnection'
>;

export type CreateStoreSelectStore = NativeStackScreenProps<
  StoresSettingsStack,
  'SelectStore'
>;

export type RouteName =
  | keyof RootStack
  | keyof ResetPasswordStack
  | keyof SignUpStack
  | keyof CreateCampaignStack;

export type CreateGroupStack = {
  SocialPage?: {
    shouldResetGroupId?: boolean;
  };
  CreatedGroupSuccessPage: undefined;
  ChooseSocialPage: { socialId: string; socialType: SocialType };
};

export type CreateGroupStackNavigation =
  NativeStackNavigationProp<CreateGroupStack>;

export type SocialPageCreateGroupProps = NativeStackScreenProps<
  CreateGroupStack,
  'SocialPage'
>;
