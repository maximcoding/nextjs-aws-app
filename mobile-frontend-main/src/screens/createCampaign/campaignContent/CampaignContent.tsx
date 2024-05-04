import { useNavigation } from '@react-navigation/native';
import React, { useCallback, useMemo } from 'react';

import PageContent from '../../../shared/components/pageContent';
import ScreenIndicator from '../../../shared/components/screenIndicator/ScreenIndicator';
import { useTranslation } from '../../../shared/context/TranslationContext';
import { useUserProfile } from '../../../shared/context/UserProfileContext';
import { CreateCampaignStackNavigation } from '../../../types/navigation';
import { useCreateCampaign } from '../CreateCampaignContext';

const CampaignContent = () => {
  const {
    pageContent,
    selectedContent,
    setPageContent,
    handleSelectContent,
    maximumNumberOfContent,
  } = useCreateCampaign();

  const { translate } = useTranslation();
  const { navigate } = useNavigation<CreateCampaignStackNavigation>();
  const { selectedStoreId } = useUserProfile();

  const onNext = useCallback(
    () => navigate(selectedStoreId ? 'CampaignAudience' : 'StorePOS'),
    [navigate, selectedStoreId]
  );

  const isDisabled = useMemo(
    () =>
      selectedContent.length === 0 ||
      selectedContent.length > maximumNumberOfContent,
    [selectedContent, maximumNumberOfContent]
  );

  return (
    <PageContent
      pageContent={pageContent}
      selectedContent={selectedContent}
      onContentSelect={handleSelectContent}
      onContentChange={setPageContent}
      maxSelectableContent={maximumNumberOfContent}
      actionTitle={translate('pageContent_continue', {
        selected: selectedContent.length,
        maximum: maximumNumberOfContent,
      })}
      onNext={onNext}
      bottomContent={<ScreenIndicator screens={4} activeScreen={1} />}
      disableButton={isDisabled}
    />
  );
};

export default CampaignContent;
