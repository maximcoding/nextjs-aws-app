import React from 'react';
import { StyleSheet } from 'react-native';

import NewsletterIcon from '../../../../images/newsletter-main-icon.svg';
import { useTranslation } from '../../../../shared/context/TranslationContext';
import TemplateIcon from './Template';

type NewsletterIconProps = {
  color: string;
};

const Newsletter = ({ color }: NewsletterIconProps) => {
  const { translate } = useTranslation();

  return (
    <TemplateIcon
      color={color}
      icon={<NewsletterIcon fill={color} height={40} />}
      text={translate('navigationBar_newsletter')}
      customStyles={styles.customMargin}
    />
  );
};

const styles = StyleSheet.create({
  customMargin: {
    marginTop: 21,
  },
});

export default Newsletter;
