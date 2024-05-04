import React, { useCallback, useEffect, useState } from 'react';

import StoreLocation from '../../../../screens/storeLocation/StoreLocation';
import { SquareStoreLocation } from '../../../../types/api';
import analyticsProvider from '../../../../utils/analyticsProvider';
import { useUserProfile } from '../../../context/UserProfileContext';
import useApi from '../../../hooks/useApi.hook';
import useCustomBackButton from '../../../hooks/useCustomBackButton.hook';

interface SquareStoreLocationPickerProps {
  storeId?: string;
  onStoreAdded: () => void;
}

const SquareStoreLocationPicker = ({
  storeId,
  onStoreAdded,
}: SquareStoreLocationPickerProps) => {
  useCustomBackButton({ blockGoingBack: true });
  const { setSelectedStoreId, selectedStoreId, addStore, updateStore } =
    useUserProfile();
  const { getSquareStoresLocations, updateStoreLocationId } = useApi();

  const [isLoadingLocations, setIsLoadingLocations] = useState<boolean>(false);
  const [storesLocations, setStoresLocations] =
    useState<Array<SquareStoreLocation> | null>(null);
  const [selectedLocationId, setSelectedLocationId] = useState<string | null>(
    null
  );
  const [isUpdatingLocation, setIsUpdatingLocation] = useState<boolean>(false);

  useEffect(() => {
    const fetchSquareStoresLocations = async (currentStoreId: string) => {
      setIsLoadingLocations(true);

      const locations = await getSquareStoresLocations(currentStoreId);

      if (!locations) {
        setIsLoadingLocations(false);
        return;
      }

      setStoresLocations(locations);
      setSelectedLocationId(locations[0].id);

      setIsLoadingLocations(false);
    };

    if (storeId) {
      addStore({
        id: storeId,
        type: 'square',
        isManuallyConnected: false,
      });
      setSelectedStoreId(storeId);
      fetchSquareStoresLocations(storeId);
    }
  }, [
    storeId,
    setSelectedStoreId,
    getSquareStoresLocations,
    setSelectedLocationId,
    addStore,
  ]);

  const handleOnPress = useCallback(async () => {
    if (!selectedStoreId || !selectedLocationId) {
      return;
    }

    setIsUpdatingLocation(true);

    const store = await updateStoreLocationId(
      selectedStoreId,
      selectedLocationId
    );

    if (store) {
      updateStore(store);
    }

    setIsUpdatingLocation(false);

    onStoreAdded();
  }, [
    updateStoreLocationId,
    selectedStoreId,
    selectedLocationId,
    onStoreAdded,
    updateStore,
  ]);

  useEffect(() => {
    const prepare = async () => {
      await analyticsProvider.screenView('CampaignSelectPOSProviderLocation');
    };

    prepare();
  }, []);

  return (
    <StoreLocation
      onPress={handleOnPress}
      onSelect={setSelectedLocationId}
      value={selectedLocationId}
      options={storesLocations}
      isLoading={isLoadingLocations}
      isUpdating={isUpdatingLocation}
    />
  );
};

export default SquareStoreLocationPicker;
