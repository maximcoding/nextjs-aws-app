import { useNavigation } from '@react-navigation/native';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import SignOutIcon from '../../images/sign-out-icon.svg';
import Subheader from '../../shared/components/subheader/Subheader';
import withKeyboardDismisser from '../../shared/components/withKeyboardDismisser/withKeyboardDismisser';
import { useTranslation } from '../../shared/context/TranslationContext';
import { useUserProfile } from '../../shared/context/UserProfileContext';
import useApi from '../../shared/hooks/useApi.hook';
import useAuthenticator from '../../shared/hooks/useAuthenticator.hook';
import {
  accountDetailsDeleteAccountTextColor,
  accountDetailsSignOutTextColor,
} from '../../styles/colors';
import { RootStackNavigation } from '../../types/navigation';
import analyticsProvider from '../../utils/analyticsProvider';
import withSafeAreaView from '../../utils/withSafeAreaView';
import AccountDetailsForm from './AccountDetailsForm';
import DeleteAccountModal from './DeleteAccountModal';

const AccountDetails = () => {
  const { translate } = useTranslation();
  const {
    signOut,
    deleteAccount,
    isLoading: isAuthLoading,
    error: authError,
  } = useAuthenticator();
  const { reset } = useNavigation<RootStackNavigation>();
  const { isLoading: isApiLoading, deleteUser, error: apiError } = useApi();
  const { userProfile, resetUserProfile } = useUserProfile();

  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const showModal = useCallback(() => setIsModalVisible(true), []);
  const closeModal = useCallback(() => setIsModalVisible(false), []);

  // clear all screens to be sure that we don't have any leftover data from the previous user
  const redirectToSignIn = useCallback(() => {
    resetUserProfile();
    reset({ index: 0, routes: [{ name: 'SignIn' }] });
  }, [resetUserProfile, reset]);

  const [isDeletingAccount, setIsDeletingAccount] = useState<boolean>(false);

  useEffect(() => {
    // set loading when first loading (api or auth) starts
    if (
      !isDeletingAccount &&
      (isApiLoading.deleteUser || isAuthLoading.deleteAccount)
    ) {
      setIsDeletingAccount(true);
    }

    // disable loading when both loadings (api and auth) stopped
    if (
      isDeletingAccount &&
      !isApiLoading.deleteUser &&
      !isAuthLoading.deleteAccount
    ) {
      setIsDeletingAccount(false);
    }
  }, [isApiLoading.deleteUser, isAuthLoading.deleteAccount, isDeletingAccount]);

  const onSignOut = useCallback(async () => {
    await signOut();
    await analyticsProvider.onSignOut();
    redirectToSignIn();
  }, [signOut, redirectToSignIn]);

  const onDelete = useCallback(async () => {
    const userDeleted = await deleteUser();

    if (!userDeleted) {
      return;
    }

    await deleteAccount();

    closeModal();
    redirectToSignIn();
  }, [deleteUser, deleteAccount, closeModal, redirectToSignIn]);

  useEffect(() => {
    const prepare = async () => {
      await analyticsProvider.screenView('SettingsProfile');
    };

    prepare();
  }, []);

  return (
    <View style={[styles.main, isModalVisible ? styles.mainWithOpacity : null]}>
      <Subheader
        style={styles.subheader}
        title={translate('accountDetails_subheaderTitle')}
        description={translate('accountDetails_subheaderDescription')}
      />

      <View style={styles.container}>
        <AccountDetailsForm
          disabled={isDeletingAccount || isAuthLoading.signOut}
        />

        <View>
          <Pressable style={styles.deleteContainer} onPress={showModal}>
            <Text style={styles.deleteText}>
              {translate('accountDetails_deleteAccount')}
            </Text>
          </Pressable>

          <Pressable
            onPress={onSignOut}
            disabled={isApiLoading.updateUser || isAuthLoading.signOut}
          >
            {isAuthLoading.signOut ? (
              <View style={styles.signOutContainer}>
                <ActivityIndicator size="small" color={styles.loader.color} />
                <Text style={styles.signOutText}>
                  {translate('logOutInProgress')}
                </Text>
              </View>
            ) : (
              <View style={styles.signOutContainer}>
                <SignOutIcon />
                <Text style={styles.signOutText}>
                  {translate('accountDetails_signOut', {
                    email: userProfile.email || '',
                  })}
                </Text>
              </View>
            )}
          </Pressable>
        </View>

        <DeleteAccountModal
          visible={isModalVisible}
          closeModal={closeModal}
          onDelete={onDelete}
          error={apiError.deleteUser || authError.deleteAccount}
          isLoading={isDeletingAccount}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  main: { flex: 1 },
  mainWithOpacity: { opacity: 0.4 },
  subheader: {
    height: 80,
    paddingTop: 15,
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 10,
    justifyContent: 'space-between',
  },
  signOutContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  signOutText: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: accountDetailsSignOutTextColor,
    paddingLeft: 10,
  },
  loader: {
    color: accountDetailsSignOutTextColor,
  },
  deleteContainer: {
    marginBottom: 30,
  },
  deleteText: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: accountDetailsDeleteAccountTextColor,
    textAlign: 'center',
  },
});

export default withKeyboardDismisser(withSafeAreaView(AccountDetails));
