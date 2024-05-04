import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useCallback } from 'react';
import { BackHandler } from 'react-native';

import { CompositedStackNavigation } from '../../types/navigation';

interface UseCustomBackButtonProps {
  exitOnBack?: boolean;
  goHomeOnBack?: boolean;
  blockGoingBack?: boolean;
}

const useCustomBackButton = ({
  exitOnBack,
  goHomeOnBack,
  blockGoingBack,
}: UseCustomBackButtonProps) => {
  const { popToTop } = useNavigation<CompositedStackNavigation>();

  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        // trigger navigation event
        if (!exitOnBack && !goHomeOnBack && !blockGoingBack) {
          return false;
        }

        if (blockGoingBack) {
          return true;
        }

        if (exitOnBack) {
          BackHandler.exitApp();
          return true;
        }

        popToTop();
        return true;
      };

      BackHandler.addEventListener('hardwareBackPress', onBackPress);

      return () =>
        BackHandler.removeEventListener('hardwareBackPress', onBackPress);
    }, [exitOnBack, goHomeOnBack, popToTop, blockGoingBack])
  );
};

export default useCustomBackButton;
