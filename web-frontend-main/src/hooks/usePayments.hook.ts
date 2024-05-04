import { useCallback, useEffect, useState } from 'react';
import useApi from '@/src/hooks/useApi';
import { TranslationId } from '@/src/types/translations';
import { useUserProfileContext } from '@/src/hooks/useUserProfileContext.hook';
import { IPaymentMethod } from '@/src/types/api';

const usePayments = () => {
  // const stipe = useStripe();
  const { setUpPaymentMethod, getPaymentMethods } = useApi();
  const { userProfile } = useUserProfileContext();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<TranslationId | null>(null);

  const [paymentsMethods, setPaymentsMethods] = useState<IPaymentMethod[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<IPaymentMethod | null>(null);

  const addPaymentMethod = useCallback(async () => {
    setIsLoading(true);
    const paymentSetupData = await setUpPaymentMethod();
    setIsLoading(false);
    // eslint-disable-next-line consistent-return
    return paymentSetupData;
  }, [setUpPaymentMethod]);

  const confirmPaymentAuth = useCallback(async (customerSecret: string) => {
    setIsLoading(true);
    setError(null);
    const result = { paymentIntent: { status: '' }, error: {} }; // = await confirmPayment(customerSecret);
    if (result.error) {
      setIsLoading(false);
      setError('payments_errors_confirmPaymentOperationFailed');
      return;
    }
    setIsLoading(false);
    // eslint-disable-next-line consistent-return
    return result.paymentIntent.status;
  }, []);

  const fetchPaymentMethods = useCallback(
    async (stripeId: string, closeDialog?: boolean) => {
      setIsLoading(true);
      setError(null);
      if (paymentsMethods.length) {
        return;
      }
      const response = (await getPaymentMethods(stripeId)) || [];
      if (!response) {
        setError('payments_errors_getPaymentMethodsOperationFailed');
      }
      setIsLoading(false);
      setPaymentsMethods(response);
    },
    [getPaymentMethods, paymentsMethods.length]
  );

  const setDefaultPayment: Function = useCallback(() => {
    const firstObj = paymentsMethods[0];
    if (!paymentMethod && firstObj) {
      setPaymentMethod(firstObj);
    }
  }, [paymentMethod, paymentsMethods]);

  useEffect(() => {
    if (paymentsMethods.length > 0) {
      setDefaultPayment();
    }
  }, [paymentsMethods, setDefaultPayment]);

  return {
    isLoading,
    error,
    addPaymentMethod,
    fetchPaymentMethods,
    paymentsMethods,
    paymentMethod,
    setPaymentMethod,
  };
};

export default usePayments;
