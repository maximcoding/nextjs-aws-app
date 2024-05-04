import Slider from '@react-native-community/slider';
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';

import Button from '../../../shared/components/button/Button';
import CampaignBudget from '../../../shared/components/campaignBudget/CampaignBudget';
import useCampaignBudget from '../../../shared/components/campaignBudget/useCampaignBudget.hook';
import ApiError from '../../../shared/components/errors/ApiError';
import SectionHeader from '../../../shared/components/sectionHeader/SectionHeader';
import { useTranslation } from '../../../shared/context/TranslationContext';
import {
  campaignAudienceSliderMinimumTrackTintColor,
  campaignAudienceSliderThumbTintColor,
} from '../../../styles/colors';
import { useEditCampaign } from '../EditCampaignContext';
import useEditCampaignBudget from './useEditCampaignBudget.hook';

const EditCampaignBudget = () => {
  const {
    serviceFee,
    totalBudget,
    dailyBudget,
    onBudgetChange,
    adViews,
    customers,
    minBudget,
    maxBudget,
    isLoading: isLoadingBudget,
    pricingOptions,
    selectedPricingId,
    error: budgetError,
  } = useCampaignBudget();

  const { translate } = useTranslation();

  const {
    campaign,
    isFetching: isFetchingCampaign,
    campaignId,
  } = useEditCampaign();

  const {
    isUpdating,
    error: updateError,
    updateCampaignBudget,
  } = useEditCampaignBudget({
    pricingId: selectedPricingId,
    campaignId,
  });

  const [initialBudgetStep, setInitialBudgetStep] = useState<number>(1);

  useEffect(() => {
    const campaignBudget = campaign?.budget
      ? parseInt(campaign.budget, 10) / 100
      : 0;

    const newIndex = pricingOptions.findIndex(
      ({ value }) => value === campaignBudget
    );

    if (newIndex !== -1) {
      onBudgetChange(newIndex);
      setInitialBudgetStep(newIndex);
    }
  }, [pricingOptions, campaign, onBudgetChange]);

  const isDirty = useMemo(() => {
    const currentlySelectedOptionIndex = pricingOptions.findIndex(
      ({ id }) => selectedPricingId === id
    );
    return currentlySelectedOptionIndex !== initialBudgetStep;
  }, [pricingOptions, selectedPricingId, initialBudgetStep]);

  return (
    <View>
      <>
        <SectionHeader title={translate('editCampaign_budget')} />
        <CampaignBudget
          isLoading={isFetchingCampaign || isLoadingBudget}
          serviceFee={`$${serviceFee}`}
          customers={customers.toLocaleString()}
          adViews={adViews.toLocaleString()}
          dailyBudget={`$${dailyBudget}`}
          totalBudget={`$ ${totalBudget.toLocaleString()}`}
        />
        {isFetchingCampaign || isLoadingBudget ? (
          <View style={styles.sliderIndicator}>
            <ActivityIndicator size="large" />
          </View>
        ) : (
          <Slider
            style={styles.slider}
            minimumValue={minBudget.index}
            maximumValue={maxBudget.index}
            step={1}
            value={initialBudgetStep}
            onValueChange={onBudgetChange}
            minimumTrackTintColor={campaignAudienceSliderMinimumTrackTintColor}
            thumbTintColor={
              Platform.OS === 'android'
                ? campaignAudienceSliderThumbTintColor
                : undefined
            }
          />
        )}

        {budgetError && (
          <ApiError
            error={budgetError}
            defaultMessage="editCampaign_failedToRetrieveBudget"
          />
        )}
        {updateError && (
          <ApiError
            error={updateError}
            defaultMessage="editCampaign_failedToUpdateBudget"
          />
        )}

        <Button
          onPress={updateCampaignBudget}
          title={translate('editCampaign_updateBudget')}
          disabled={!isDirty}
          style={styles.updateButton}
          isLoading={isUpdating}
        />
      </>
    </View>
  );
};

export default EditCampaignBudget;

const styles = StyleSheet.create({
  loaderContainer: {
    paddingTop: 20,
  },
  updateButton: {
    marginTop: 20,
  },
  sliderIndicator: {
    minHeight: 40,
    marginTop: 20,
  },
  slider: {
    marginTop: 20,
  },
});
