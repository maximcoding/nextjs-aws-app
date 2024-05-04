import { useStripe } from '@stripe/stripe-react-native';
import { useCallback, useState } from 'react';

import { TranslationId } from '../../types/translations';
import useApi from './useApi.hook';

const usePayments = () => {
  const { initPaymentSheet, presentPaymentSheet, confirmPayment } = useStripe();
  const { setUpPaymentMethod, getPaymentMethods } = useApi();

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<TranslationId | null>(null);

  const addPaymentMethod = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    const paymentSetupData = await setUpPaymentMethod();

    if (!paymentSetupData) {
      setIsLoading(false);
      setError('payments_errors_addPaymentMethodOperationFailed');

      return;
    }

    const initResult = await initPaymentSheet({
      merchantDisplayName: 'Rulrr, Inc.',
      customerId: paymentSetupData.customerId,
      customerEphemeralKeySecret: paymentSetupData.ephemeralKey,
      setupIntentClientSecret: paymentSetupData.setupIntentKey,
    });

    if (initResult.error) {
      setIsLoading(false);
      setError('payments_errors_addPaymentMethodOperationFailed');

      return;
    }

    const presentSheetResult = await presentPaymentSheet();

    if (
      presentSheetResult.error &&
      presentSheetResult.error.code === 'Canceled'
    ) {
      setIsLoading(false);
      return;
    }

    if (presentSheetResult.error) {
      setIsLoading(false);
      setError('payments_errors_addPaymentMethodOperationFailed');
      return;
    }

    setIsLoading(false);

    return {
      stripeId: paymentSetupData.customerId,
    };
  }, [setUpPaymentMethod, initPaymentSheet, presentPaymentSheet]);

  const loadPaymentMethods = useCallback(
    async (stripeId: string) => {
      setIsLoading(true);
      setError(null);

      const paymentMethods = await getPaymentMethods(stripeId);

      if (!paymentMethods) {
        setIsLoading(false);
        setError('payments_errors_getPaymentMethodsOperationFailed');
        return;
      }

      setIsLoading(false);
      return paymentMethods;
    },
    [getPaymentMethods]
  );

  const confirmPaymentAuth = useCallback(
    async (customerSecret: string) => {
      setIsLoading(true);
      setError(null);

      const result = await confirmPayment(customerSecret);

      if (result.error) {
        setIsLoading(false);
        setError('payments_errors_confirmPaymentOperationFailed');
        return;
      }

      setIsLoading(false);
      return result.paymentIntent.status;
    },
    [confirmPayment]
  );

  return {
    isLoading,
    error,
    addPaymentMethod,
    loadPaymentMethods,
    confirmPaymentAuth,
  };
};

export default usePayments;
