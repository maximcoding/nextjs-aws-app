import { useNavigation } from '@react-navigation/native';
import React, { useCallback, useMemo } from 'react';

import ApiError from '../../../shared/components/errors/ApiError';
import PageContent from '../../../shared/components/pageContent';
import { useTranslation } from '../../../shared/context/TranslationContext';
import { EditCampaignStackNavigation } from '../../../types/navigation';
import useEditCampaignContent from './useEditCampaignContent.hook';

const EditCampaignContent = () => {
  const {
    content,
    selectedContent,
    handleSelectContent,
    setSocialContent,
    maximumNumberOfContent,
    updateCampaignContent,
    isUpdating,
    error,
  } = useEditCampaignContent();

  const { navigate } = useNavigation<EditCampaignStackNavigation>();

  const { translate } = useTranslation();

  const handleContentUpdate = useCallback(async () => {
    await updateCampaignContent();
    navigate('EditCampaignMain');
  }, [updateCampaignContent, navigate]);

  const isDisabled = useMemo(
    () =>
      selectedContent.length === 0 ||
      selectedContent.length > maximumNumberOfContent,
    [selectedContent, maximumNumberOfContent]
  );

  return (
    <PageContent
      pageContent={content}
      selectedContent={selectedContent}
      onContentSelect={handleSelectContent}
      onContentChange={setSocialContent}
      actionTitle={translate('editCampaign_editCampaignContent_update', {
        selected: selectedContent.length,
        maximum: maximumNumberOfContent,
      })}
      onNext={handleContentUpdate}
      disableButton={isDisabled}
      isLoading={isUpdating}
      bottomContent={
        error ? (
          <ApiError
            error={error}
            defaultMessage="apiError_editCampaignContentFailed"
          />
        ) : null
      }
    />
  );
};

export default EditCampaignContent;
