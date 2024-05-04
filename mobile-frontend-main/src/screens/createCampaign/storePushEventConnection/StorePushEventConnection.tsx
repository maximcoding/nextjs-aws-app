import { useNavigation } from '@react-navigation/native';
import React from 'react';

import { StorePushEventConnection } from '../../../shared/components/store/storePushEventConnection';
import { IntegrationType } from '../../../types/api';
import {
  CreateCampaignStackNavigation,
  StorePushEventConnectionProps,
} from '../../../types/navigation';

const CreateCampaignPushEventConnection = ({
  route,
}: StorePushEventConnectionProps) => {
  const { navigate } = useNavigation<CreateCampaignStackNavigation>();

  const onDonePress = (pos: IntegrationType) =>
    navigate('SelectStore', { posType: pos });

  return (
    <StorePushEventConnection
      imageUri={route.params.imageUri}
      pos={route.params.pos}
      onDonePress={onDonePress}
    />
  );
};

export default CreateCampaignPushEventConnection;
