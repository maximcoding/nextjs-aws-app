import { useNavigation } from '@react-navigation/native';
import React, { useCallback } from 'react';

import SquareStoreLocationPicker from '../../../shared/components/store/squareStoreLocationPicker';
import {
  CreateCampaignStackNavigation,
  SquareStoreLocationProps,
} from '../../../types/navigation';

const CreateCampaignSquareStoreLocationPicker = ({
  route,
}: SquareStoreLocationProps) => {
  const { navigate } = useNavigation<CreateCampaignStackNavigation>();

  const onStoreAdded = useCallback(() => {
    navigate('CampaignAudience');
  }, [navigate]);

  return (
    <SquareStoreLocationPicker
      storeId={route.params?.storeId}
      onStoreAdded={onStoreAdded}
    />
  );
};

export default CreateCampaignSquareStoreLocationPicker;
