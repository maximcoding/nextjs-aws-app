import { useCallback, useEffect, useMemo, useState } from 'react';

import { TranslationId } from '../../../types/translations';
import { useUserProfile } from '../../context/UserProfileContext';
import useApi from '../../hooks/useApi.hook';

const CENTS_IN_DOLLAR = 100;

/*
  Formulas:
    - Ad Views = Budget / Ad Views Rate per region
    - Customers = Ad Views / Ideal Ad Frequency
 */
const useBudget = () => {
  const { getBudgetOptions, getStoreLocation, getCampaignCommitmentOptions } =
    useApi();
  const { selectedStoreId } = useUserProfile();

  const [idealAdFrequency, setIdealAdFrequency] = useState<Record<
    string,
    number
  > | null>(null);
  const [adViewsRate, setAdViewsRate] = useState<Record<string, number> | null>(
    null
  );
  const [serviceFee, setServiceFee] = useState<number>(0);
  const [pricingOptions, setPricingOptions] = useState<
    Array<{ value: number; id: string }>
  >([]);
  const [selectedPricingIndex, setSelectedPricingIndex] = useState<number>(1);
  const [storeLocationState, setStoreLocationState] = useState<string | null>(
    null
  );
  const [isLoadingBudget, setIsLoadingBudget] = useState<boolean>(false);
  const [isLoadingStoreLocation, setIsLoadingStoreLocation] =
    useState<boolean>(false);

  const [error, setError] = useState<TranslationId | null>(null);

  useEffect(() => {
    const fetchBudgetOptions = async () => {
      setIsLoadingBudget(true);

      try {
        const campaignCommitmentOptions = await getCampaignCommitmentOptions();

        if (!campaignCommitmentOptions) {
          setIsLoadingBudget(false);
          throw new Error('Missing campaign commitment options');
        }

        try {
          const parsedIdealAdFrequency = JSON.parse(
            campaignCommitmentOptions.idealAdFrequency
          );
          const parsedAdViewsRate = JSON.parse(
            campaignCommitmentOptions.adViewsRate
          );

          setIdealAdFrequency(parsedIdealAdFrequency);
          setAdViewsRate(parsedAdViewsRate);
        } catch {
          setIsLoadingBudget(false);
          throw new Error('Failed to parse campaign commitment options');
        }

        const budgetOptions = await getBudgetOptions();

        if (!budgetOptions) {
          setIsLoadingBudget(false);
          throw new Error('Missing budget options');
        }

        if (!Number(budgetOptions.serviceFee)) {
          setIsLoadingBudget(false);
          throw new Error('Missing service fee');
        }

        if (!budgetOptions.pricingOptions.length) {
          setIsLoadingBudget(false);
          throw new Error('Missing pricing options');
        }

        const sortedPricing = budgetOptions.pricingOptions
          .sort((a, b) => {
            if (Number(a.value) < Number(b.value)) {
              return -1;
            }

            if (Number(a.value) > Number(b.value)) {
              return 1;
            }

            return 0;
          })
          .map((pricing) => ({
            id: pricing.id,
            value: Number(pricing.value) / CENTS_IN_DOLLAR,
          }));

        setServiceFee(Number(budgetOptions.serviceFee) / CENTS_IN_DOLLAR);
        setPricingOptions(sortedPricing);
      } catch {
        setError('createCampaign_errors_getBudgetOptionsFailed');
      }

      setIsLoadingBudget(false);
    };

    fetchBudgetOptions();
  }, [getBudgetOptions, getCampaignCommitmentOptions]);

  useEffect(() => {
    if (selectedStoreId) {
      const fetchStoreLocation = async () => {
        setIsLoadingStoreLocation(true);
        const storeLocation = await getStoreLocation(selectedStoreId);

        setStoreLocationState(storeLocation?.state || null);
        setIsLoadingStoreLocation(false);
      };

      fetchStoreLocation();
    }
  }, [selectedStoreId, getStoreLocation]);

  const selectedPricingId = useMemo(
    () =>
      pricingOptions.length ? pricingOptions[selectedPricingIndex].id : null,
    [pricingOptions, selectedPricingIndex]
  );

  const minBudget = useMemo(() => {
    const pricingIndex = 0;

    return {
      index: pricingIndex,
      value: pricingOptions[pricingIndex]?.value,
    };
  }, [pricingOptions]);

  const maxBudget = useMemo(() => {
    const pricingIndex = pricingOptions.length - 1;

    return {
      index: pricingIndex,
      value: pricingOptions[pricingIndex]?.value,
    };
  }, [pricingOptions]);

  const totalBudget = useMemo(() => {
    if (!pricingOptions.length) {
      return 0;
    }

    return pricingOptions[selectedPricingIndex].value - serviceFee;
  }, [pricingOptions, selectedPricingIndex, serviceFee]);

  const dailyBudget = useMemo(
    () => Number(totalBudget / 30).toFixed(2),
    [totalBudget]
  );

  const adViews = useMemo(() => {
    if (!adViewsRate) {
      return 0;
    }

    const adViewsRateForStoreState =
      adViewsRate[storeLocationState || 'Default'] || adViewsRate.Default;

    return Math.floor(totalBudget / adViewsRateForStoreState);
  }, [totalBudget, storeLocationState, adViewsRate]);

  const customers = useMemo(() => {
    if (!idealAdFrequency) {
      return 0;
    }

    const idealAdFrequencyForStoreState =
      idealAdFrequency[storeLocationState || 'Default'] ||
      idealAdFrequency.Default;

    return Math.floor(adViews / idealAdFrequencyForStoreState);
  }, [adViews, storeLocationState, idealAdFrequency]);

  const onBudgetChange = useCallback((value: number) => {
    setSelectedPricingIndex(value);
  }, []);

  return {
    serviceFee,
    totalBudget,
    dailyBudget,
    onBudgetChange,
    adViews,
    customers,
    minBudget,
    maxBudget,
    isLoading: isLoadingBudget || isLoadingStoreLocation,
    selectedPricingId,
    pricingOptions,
    error,
  };
};

export default useBudget;
