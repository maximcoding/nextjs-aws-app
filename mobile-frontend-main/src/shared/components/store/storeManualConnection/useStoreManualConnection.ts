import { zodResolver } from '@hookform/resolvers/zod';
import { useCallback, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';

import getSchema, {
  manualConnectionLocation,
} from '../../../../schemas/storeManualConnectionSchema';
import { Store } from '../../../../types/api';
import { Location } from '../../../../types/common';
import { TranslationId } from '../../../../types/translations';
import { useTranslation } from '../../../context/TranslationContext';
import { useUserProfile } from '../../../context/UserProfileContext';
import useApi from '../../../hooks/useApi.hook';

type FormData = {
  storeName: string;
  storeType: string;
};

interface UseStoreManualConnectionProps {
  imageUri?: string;
  posType?: string;
  onStoreCreated: (store: Store) => void;
}

const useStoreManualConnection = ({
  imageUri,
  posType,
  onStoreCreated,
}: UseStoreManualConnectionProps) => {
  const { translate } = useTranslation();
  const {
    selectedGroupId,
    setSelectedStoreId,
    addStore: addUserProfileStore,
    posConfig,
  } = useUserProfile();
  const { addStore } = useApi();

  const [location, setLocation] = useState<Location | null>(null);

  const [isLoading, setIsLoading] = useState<boolean>(false);

  const posImageSource = imageUri ? { uri: imageUri } : null;

  const locationDetails = useMemo(
    () => [
      { label: translate('street'), value: location?.street },
      { label: translate('city'), value: location?.city },
      { label: translate('state'), value: location?.state },
      { label: translate('country'), value: location?.country },
    ],
    [translate, location]
  );

  const isLocationValid = useMemo(
    () =>
      Boolean(location && manualConnectionLocation.safeParse(location).success),
    [location]
  );

  const locationError: TranslationId | null = useMemo(() => {
    if (location && !manualConnectionLocation.safeParse(location).success) {
      return 'storeManualConnection_validation_wrongLocation';
    }

    return null;
  }, [location]);

  const schema = getSchema({
    storeNameEmpty: translate('validation_storeNameEmpty'),
    storeTypeEmpty: translate('validation_storeTypeEmpty'),
  });

  const {
    control,
    handleSubmit,
    formState: { errors, isValid: isFormValid },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    mode: 'onBlur',
    defaultValues: {
      storeName: '',
      storeType: posType || '',
    },
  });

  const onSubmit = useCallback(
    async (values: FormData) => {
      if (!selectedGroupId) {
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
        groupId: selectedGroupId,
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
      setSelectedStoreId(store.id);

      setIsLoading(false);
      onStoreCreated(store);
    },
    [
      selectedGroupId,
      addStore,
      setSelectedStoreId,
      addUserProfileStore,
      location,
      isLocationValid,
      onStoreCreated,
    ]
  );

  const connectStore = useCallback(
    () => handleSubmit(onSubmit),
    [handleSubmit, onSubmit]
  );

  const posDescription = posConfig.find(
    (config) => config.key === posType
  )?.description;

  return {
    posImageSource,
    connectStore,
    formControl: control,
    formErrors: errors,
    isFormValid,
    isLocationValid,
    setLocation,
    location,
    locationDetails,
    locationError,
    isLoading,
    posDescription,
  };
};

export default useStoreManualConnection;
