import Intercom from '@intercom/intercom-react-native';
import hmac from 'crypto-js/hmac-sha256';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

import { useUserProfile } from '../../shared/context/UserProfileContext';
import exportedEnvProvider from '../../utils/envProvider';
import useDashboard from '../dashboard/useDashboard.hook';

export const useIntercom = () => {
  const [isError, setIsError] = useState(false);

  const { userProfile } = useUserProfile();
  const { isLoading } = useDashboard();

  useEffect(() => {
    const initialize = async () => {
      try {
        if (!exportedEnvProvider.isIntercomProvided) {
          setIsError(true);
          return;
        }
        if (isLoading) {
          return;
        }

        if (!userProfile.firstName || !userProfile.email) {
          // to make sure that user is not cached while switching accounts
          await Intercom.logout();

          await Intercom.loginUnidentifiedUser();
        } else {
          // to make sure that user is not cached while switching accounts
          await Intercom.logout();

          const key =
            Platform.OS === 'android'
              ? exportedEnvProvider.intercomAndroidVerificationKey
              : exportedEnvProvider.intercomIosVerificationKey;

          const hash = hmac(userProfile.email, key);

          await Intercom.setUserHash(hash.toString());

          await Intercom.loginUserWithUserAttributes({
            userId: userProfile.email,
            name: userProfile.firstName,
            email: userProfile.email,
            customAttributes: {
              stripeId: userProfile.stripeId ?? 'not provided',
              country: userProfile.countryCode ?? 'not provided',
            },
          });
        }
      } catch (error) {
        console.error('[INTERCOM]', { error });

        setIsError(true);
      }
    };

    initialize();
  }, [
    userProfile.countryCode,
    userProfile.email,
    userProfile.firstName,
    userProfile.stripeId,
    isLoading,
  ]);

  const openIntercom = async () => {
    try {
      await Intercom.present();
    } catch (error) {
      setIsError(true);

      console.error({ error });
    }
  };

  return { openIntercom, isError };
};
