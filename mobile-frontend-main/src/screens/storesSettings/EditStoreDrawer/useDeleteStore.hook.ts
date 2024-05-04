import { useNavigation } from '@react-navigation/native';
import { useCallback, useState } from 'react';

import { useUserProfile } from '../../../shared/context/UserProfileContext';
import { RootStackNavigation } from '../../../types/navigation';
import api from '../../../utils/api/api';

type ModalMode = null | 'confirmation' | 'running-campaign';

const useDeleteStore = (storeId: string | null) => {
  const { navigate } = useNavigation<RootStackNavigation>();
  const [modalToShow, setModalToShow] = useState<ModalMode>(null);
  const [error, setError] = useState<Error | unknown | null>();
  const [inProgress, setInProgress] = useState<boolean>(false);

  const { campaigns, refreshStores } = useUserProfile();

  const changeModal = useCallback((modalMode: ModalMode) => {
    setError(null);
    setModalToShow(modalMode);
  }, []);

  const onDelete = useCallback(async () => {
    try {
      if (!storeId || inProgress) {
        return;
      }
      if (
        campaigns.find(
          (campaign) =>
            campaign.status === 'active' && campaign.storeId === storeId
        )
      ) {
        setModalToShow('running-campaign');
        return;
      }

      setInProgress(true);

      await api.deleteStore(storeId);

      setInProgress(false);
      setModalToShow(null);
      setError(null);

      await refreshStores({ selectFirstStore: true });

      navigate('StoresSettings');
    } catch (err) {
      setError(err);
    }
  }, [navigate, refreshStores, inProgress, campaigns, storeId]);

  return {
    showConfirmationModal: modalToShow === 'confirmation',
    showRunningCampaignsModal: modalToShow === 'running-campaign',
    inProgress,
    changeModal,
    onDelete,
    error,
  };
};

export default useDeleteStore;
