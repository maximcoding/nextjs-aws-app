import React from 'react';

import DashboardCampaignsIcon from '../../../../images/dashboard-campaigns-icon.svg';
import { useTranslation } from '../../../../shared/context/TranslationContext';
import TemplateIcon from './Template';

type CampaingsProps = {
  color: string;
};

const Campaings = ({ color }: CampaingsProps) => {
  const { translate } = useTranslation();

  return (
    <TemplateIcon
      color={color}
      icon={<DashboardCampaignsIcon fill={color} height={35} />}
      text={translate('navigationBar_campaings')}
    />
  );
};

export default Campaings;
