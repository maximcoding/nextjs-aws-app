import React from 'react';

import DashboardMainIcon from '../../../../images/dashboard-main-icon.svg';
import { useTranslation } from '../../../../shared/context/TranslationContext';
import TemplateIcon from './Template';

type MainIconProps = {
  color: string;
};

const Main = ({ color }: MainIconProps) => {
  const { translate } = useTranslation();

  return (
    <TemplateIcon
      color={color}
      icon={<DashboardMainIcon fill={color} height={35} />}
      text={translate('navigationBar_dashboard')}
    />
  );
};

export default Main;
