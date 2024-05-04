import React, { useCallback, useEffect, useMemo } from 'react';
import {
  ActivityIndicator,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';

import SectionHeader from '../../../shared/components/sectionHeader/SectionHeader';
import Select from '../../../shared/components/select/Select';
import { useTranslation } from '../../../shared/context/TranslationContext';
import { useUserProfile } from '../../../shared/context/UserProfileContext';
import usePayments from '../../../shared/hooks/usePayments.hook';
import { errorTextColor } from '../../../styles/colors';

interface SelectPaymentProps {
  value: string | null;
  onChange: (value: string) => void;
  style?: StyleProp<ViewStyle>;
}

const SelectPayment = ({ value, onChange, style }: SelectPaymentProps) => {
  const { translate } = useTranslation();
  const { userProfile, setUserProfile } = useUserProfile();
  const {
    error: paymentError,
    isLoading: isLoadingPayment,
    addPaymentMethod,
    loadPaymentMethods,
  } = usePayments();

  const paymentSelectOptions = useMemo(
    () =>
      userProfile.paymentMethods.map((paymentMethod) => ({
        value: paymentMethod.id,
        label: `${paymentMethod.brand} **** ${paymentMethod.last4}`,
      })),
    [userProfile.paymentMethods]
  );

  const handleAddPaymentMethod = useCallback(async () => {
    const addPaymentMethodResult = await addPaymentMethod();

    if (!addPaymentMethodResult) {
      return;
    }

    if (
      !userProfile.stripeId ||
      userProfile.stripeId !== addPaymentMethodResult.stripeId
    ) {
      // skip fetching payment methods - user profile update will trigger the useEffect fetching payment methods
      setUserProfile({ stripeId: addPaymentMethodResult.stripeId });
      return;
    }

    const paymentMethods = await loadPaymentMethods(
      addPaymentMethodResult.stripeId
    );

    if (paymentMethods) {
      setUserProfile({ paymentMethods });
      onChange(paymentMethods[0]?.id);
    }
  }, [
    addPaymentMethod,
    userProfile,
    setUserProfile,
    loadPaymentMethods,
    onChange,
  ]);

  useEffect(() => {
    if (!userProfile.stripeId) {
      return;
    }

    const getPaymentMethods = async (stripeId: string) => {
      const paymentMethods = await loadPaymentMethods(stripeId);

      if (paymentMethods) {
        setUserProfile({ paymentMethods });
        onChange(paymentMethods[0]?.id);
      }
    };

    getPaymentMethods(userProfile.stripeId);
  }, [loadPaymentMethods, userProfile.stripeId, setUserProfile, onChange]);

  return (
    <View style={[style]}>
      <SectionHeader
        style={styles.sectionHeader}
        title={translate('campaignAudience_paymentHeader')}
        tooltipMessage="Test"
      />

      {isLoadingPayment ? (
        <ActivityIndicator size="small" />
      ) : (
        <Select
          options={paymentSelectOptions}
          onChange={onChange}
          value={value}
          creatable
          onCreatePress={handleAddPaymentMethod}
          createText={translate('campaignAudience_newPayment')}
        />
      )}

      {paymentError && (
        <Text style={styles.error}>{translate(paymentError)}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  sectionHeader: {
    marginBottom: 15,
  },
  error: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: errorTextColor,
    paddingLeft: 10,
    marginTop: 10,
  },
});

export default SelectPayment;
