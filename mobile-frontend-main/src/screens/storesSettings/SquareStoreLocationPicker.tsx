import { useNavigation } from '@react-navigation/native';
import React, { useCallback } from 'react';

import SquareStoreLocationPicker from '../../shared/components/store/squareStoreLocationPicker';
import {
  CreateStoreSquareStoreLocationProps,
  StoreSettingsStackNavigation,
} from '../../types/navigation';

const CreateStoreSquareStoreLocationPicker = ({
  route,
}: CreateStoreSquareStoreLocationProps) => {
  const { navigate } = useNavigation<StoreSettingsStackNavigation>();

  const onStoreAdded = useCallback(() => {
    navigate('StoreCreated');
  }, [navigate]);

  return (
    <SquareStoreLocationPicker
      storeId={route.params?.storeId}
      onStoreAdded={onStoreAdded}
    />
  );
};

export default CreateStoreSquareStoreLocationPicker;
