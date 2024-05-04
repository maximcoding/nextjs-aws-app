import { useCallback, useEffect, useMemo, useState } from 'react';
import { ILocation, IStore } from '@/src/types/api';
import { useUserProfileContext } from '@/src/hooks/useUserProfileContext.hook';
import useApi from '@/src/hooks/useApi';

type FormData = {
  storeName: string;
  storeType: string;
};

interface UseStoreManualConnectionProps {
  imageUri?: string;
  posType?: string;
  onStoreCreated: (store: IStore) => void;
}

const useStoreManualConnection = ({
  imageUri,
  posType,
  onStoreCreated,
}: UseStoreManualConnectionProps) => {
  const {
    selectedGroup,
    setSelectedStore,
    selectedStore,
    addStore: addUserProfileStore,
    posConfig,
  } = useUserProfileContext();

  const [location, setLocation] = useState<ILocation | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const posImageSource = imageUri ? { uri: imageUri } : null;
  const { addStore } = useApi();

  const isLocationValid = useMemo(() => {
    if (location) {
      return true;
    }
    return false;
  }, [location]);
  const posDescription = posConfig.find((config) => config.key === posType)?.description;

  const connectStore = useCallback(
    async (values: FormData) => {
      if (!selectedGroup?.id) {
        throw new Error('Missing group ID');
      }

      if (!isLocationValid) {
        return;
      }
      setIsLoading(true);
      const store = await addStore({
        name: values.storeName,
        type: values.storeType,
        country: location?.country || '',
        city: location?.city || '',
        street: location?.street || '',
        state: location?.state,
        groupId: selectedGroup.id,
      });
      if (!store) {
        setIsLoading(false);
        return;
      }
      addUserProfileStore({
        id: store.id,
        type: store.pos?.type,
        isManuallyConnected: store.pos?.isManuallyConnected || false,
        address: store.address,
        name: store.name,
      });

      setSelectedStore(store);

      setIsLoading(false);
      onStoreCreated(store);
    },
    [
      selectedGroup,
      addStore,
      setSelectedStore,
      addUserProfileStore,
      location,
      isLocationValid,
      onStoreCreated,
    ]
  );

  const setDefaultStoreLocation: Function = useCallback(() => {
    if (!location && selectedStore) {
      const address = selectedStore?.address;
      if (address) {
        setLocation({
          country: address.country,
          state: address.state,
          city: address.city,
          street: address.addressLine,
        });
      }
    }
  }, [location, selectedStore]);

  useEffect(() => {
    setDefaultStoreLocation();
  }, [setDefaultStoreLocation]);

  useEffect(() => {
    setLocation(null);
  }, []);

  return {
    posImageSource,
    connectStore,
    isLocationValid,
    setLocation,
    location,
    isLoading,
    posDescription,
  };
};

export default useStoreManualConnection;
