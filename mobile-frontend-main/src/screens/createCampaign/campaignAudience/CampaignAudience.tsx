import { zodResolver } from '@hookform/resolvers/zod';
import Slider from '@react-native-community/slider';
import { useNavigation } from '@react-navigation/native';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  ActivityIndicator,
  Keyboard,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import getSchema from '../../../schemas/campaignAudienceSchema';
import Button from '../../../shared/components/button/Button';
import CampaignBudget from '../../../shared/components/campaignBudget/CampaignBudget';
import useCampaignBudget from '../../../shared/components/campaignBudget/useCampaignBudget.hook';
import Input from '../../../shared/components/input/Input';
import ScreenIndicator from '../../../shared/components/screenIndicator/ScreenIndicator';
import SectionHeader from '../../../shared/components/sectionHeader/SectionHeader';
import Subheader from '../../../shared/components/subheader/Subheader';
import { useTranslation } from '../../../shared/context/TranslationContext';
import { useUserProfile } from '../../../shared/context/UserProfileContext';
import useApi from '../../../shared/hooks/useApi.hook';
import useCustomBackButton from '../../../shared/hooks/useCustomBackButton.hook';
import usePayments from '../../../shared/hooks/usePayments.hook';
import {
  campaignAudienceSliderMinimumTrackTintColor,
  campaignAudienceSliderThumbTintColor,
  errorTextColor,
} from '../../../styles/colors';
import { appHorizontalPadding } from '../../../styles/constants';
import { Store } from '../../../types/api';
import {
  CampaignAudienceProps,
  CompositedStackNavigation,
} from '../../../types/navigation';
import { TranslationId } from '../../../types/translations';
import analyticsProvider from '../../../utils/analyticsProvider';
import withSafeAreaView from '../../../utils/withSafeAreaView';
import { useCreateCampaign } from '../CreateCampaignContext';
import SelectPayment from './SelectPayment';

type FormData = {
  campaignName: string;
};

export const getDefaultCampaignName = (
  selectedStoreId: string,
  stores: Store[]
): string => {
  const selectedStore = stores.find(({ id }) => id === selectedStoreId);

  if (!selectedStore || (!selectedStore.name && !selectedStore.address?.city)) {
    return '';
  }

  return `${selectedStore.name ? `${selectedStore.name} ` : ''}${
    selectedStore?.address?.city
  }`;
};

const CampaignAudience = ({ route }: CampaignAudienceProps) => {
  useCustomBackButton({ blockGoingBack: true });
  const { navigate } = useNavigation<CompositedStackNavigation>();
  const { translate } = useTranslation();
  const {
    setSelectedStoreId,
    selectedStoreId,
    selectedGroupId,
    addCampaign,
    addStore,
    stores,
    refreshStores,
    selectedGroup,
  } = useUserProfile();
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
    selectedPricingId,
    error: budgetError,
  } = useCampaignBudget();
  const { createCampaign, error: apiError } = useApi();
  const { selectedContent } = useCreateCampaign();
  const { confirmPaymentAuth } = usePayments();

  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<
    string | null
  >(null);
  const [isCreatingCampaign, setIsCreatingCampaign] = useState<boolean>(false);
  const [createCampaignError, setCreateCampaignError] =
    useState<TranslationId | null>(null);

  const automaticCampaignName = useMemo(
    () =>
      selectedStoreId ? getDefaultCampaignName(selectedStoreId, stores) : '',
    [selectedStoreId, stores]
  );

  // Set store and store ID when being redirected from the Square integration in case of having only one store location
  useEffect(() => {
    const refetchStores = async () => {
      await refreshStores();
      if (route.params?.storeId) {
        setSelectedStoreId(route.params.storeId);
      }
    };
    refetchStores();
  }, [route.params?.storeId, setSelectedStoreId, addStore, refreshStores]);

  useEffect(() => {
    const prepare = async () => {
      await analyticsProvider.screenView('CampaignCheckout');
    };

    prepare();
  }, []);

  const schema = getSchema({
    campaignNameEmpty: translate('validation_campaignNameEmpty'),
  });

  const {
    control,
    handleSubmit,
    formState: { errors, isValid: isFormValid },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    mode: 'onBlur',
    defaultValues: {
      campaignName: '',
    },
    values: {
      campaignName: automaticCampaignName,
    },
  });

  const onSubmit = useCallback(
    async (values: FormData) => {
      setIsCreatingCampaign(true);
      setCreateCampaignError(null);

      if (
        !selectedStoreId ||
        !selectedPaymentMethod ||
        !selectedPricingId ||
        !selectedGroupId
      ) {
        setIsCreatingCampaign(false);
        setCreateCampaignError('createCampaign_errors_operationFailed');
        return;
      }
      const createCampaignResult = await createCampaign({
        campaignName: values.campaignName,
        storeId: selectedStoreId,
        groupId: selectedGroupId,
        contentRemoteIds: selectedContent,
        paymentMethodId: selectedPaymentMethod,
        priceId: selectedPricingId,
        adViewsCommitment: adViews.toString(),
        customersCommitment: customers.toString(),
        partiallyIntegrated: selectedGroup?.partiallyIntegrated ?? false,
      });

      if (!createCampaignResult) {
        setIsCreatingCampaign(false);
        setCreateCampaignError('createCampaign_errors_operationFailed');
        return;
      }

      addCampaign(createCampaignResult.campaign);

      if (createCampaignResult.subscriptionClientSecret) {
        const confirmResult = await confirmPaymentAuth(
          createCampaignResult.subscriptionClientSecret
        );

        if (!confirmResult) {
          setIsCreatingCampaign(false);
          setCreateCampaignError('createCampaign_errors_operationFailed');
          return;
        }
      }

      await analyticsProvider.onPurchase(
        totalBudget + serviceFee,
        'USD',
        selectedPricingId
      );

      setIsCreatingCampaign(false);
      navigate('Dashboard');
    },
    [
      navigate,
      createCampaign,
      selectedStoreId,
      selectedContent,
      selectedPaymentMethod,
      selectedPricingId,
      confirmPaymentAuth,
      addCampaign,
      selectedGroupId,
      adViews,
      customers,
      totalBudget,
      serviceFee,
      selectedGroup,
    ]
  );

  if (isLoadingBudget) {
    return <ActivityIndicator style={styles.loader} size="large" />;
  }

  return (
    <View style={styles.main}>
      <Subheader
        style={styles.subheader}
        title={translate('campaignAudience_subheaderTitle')}
        description={translate('campaignAudience_subheaderDescription')}
      />

      {budgetError && (
        <Text style={styles.error}>{translate(budgetError)}</Text>
      )}

      <ScrollView>
        <View style={styles.container}>
          <Pressable onPress={Keyboard.dismiss}>
            <View style={styles.section}>
              <SectionHeader
                style={styles.sectionHeader}
                title={translate('campaignAudience_campaignNameHeader')}
                tooltipMessage="Test"
              />

              <Controller
                control={control}
                name="campaignName"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    onChange={onChange}
                    value={value}
                    onBlur={onBlur}
                    placeholder={translate(
                      'campaignAudience_campaignNamePlaceholder'
                    )}
                    error={errors.campaignName?.message}
                    showEndEditingMark
                  />
                )}
              />
            </View>

            {!budgetError && (
              <View style={styles.section}>
                <SectionHeader
                  style={styles.sectionHeader}
                  title={translate('campaignAudience_budgetHeader')}
                  tooltipMessage="Test"
                />

                <CampaignBudget
                  serviceFee={`$${serviceFee}`}
                  customers={customers.toLocaleString()}
                  adViews={adViews.toLocaleString()}
                  dailyBudget={`$${dailyBudget}`}
                  totalBudget={`$ ${totalBudget.toLocaleString()}`}
                />

                <Slider
                  style={styles.slider}
                  minimumValue={minBudget.index}
                  maximumValue={maxBudget.index}
                  step={1}
                  value={1}
                  onValueChange={onBudgetChange}
                  minimumTrackTintColor={
                    campaignAudienceSliderMinimumTrackTintColor
                  }
                  thumbTintColor={
                    Platform.OS === 'android'
                      ? campaignAudienceSliderThumbTintColor
                      : undefined
                  }
                />
              </View>
            )}

            <SelectPayment
              style={styles.section}
              value={selectedPaymentMethod}
              onChange={setSelectedPaymentMethod}
            />
          </Pressable>
        </View>
      </ScrollView>

      {(apiError.createCampaign || createCampaignError) && (
        <Text style={styles.error}>
          {apiError.createCampaign
            ? translate(apiError.createCampaign)
            : createCampaignError && translate(createCampaignError)}
        </Text>
      )}

      <Button
        style={styles.button}
        onPress={handleSubmit(onSubmit)}
        title={translate('campaignAudience_launchCampaignButton')}
        isLoading={isCreatingCampaign}
        disabled={!selectedPaymentMethod || !isFormValid}
      />

      <ScreenIndicator screens={4} activeScreen={4} />
    </View>
  );
};

const styles = StyleSheet.create({
  main: {
    flex: 1,
    paddingBottom: 10,
  },
  subheader: {
    height: 80,
    paddingTop: 15,
  },
  container: {
    flex: 1,
    paddingHorizontal: appHorizontalPadding,
    paddingTop: 12,
  },
  section: {
    marginBottom: 20,
  },
  sectionHeader: {
    marginBottom: 15,
  },
  slider: {
    marginTop: 20,
  },
  button: {
    marginBottom: 20,
    marginHorizontal: appHorizontalPadding,
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  error: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: errorTextColor,
    paddingLeft: 10,
    marginHorizontal: appHorizontalPadding,
    marginVertical: 10,
  },
});

export default withSafeAreaView(CampaignAudience);
