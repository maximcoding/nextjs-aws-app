import React from 'react';
import { StyleSheet, Text } from 'react-native';

import { signUpErrorTextColor } from '../../../styles/colors';
import { TranslationId } from '../../../types/translations';
import ApiError from '../../../utils/api/apiError';
import { useTranslation } from '../../context/TranslationContext';

interface ApiErrorProps {
  error: ApiError | unknown;
  defaultMessage?: TranslationId;
  additionalDescription?: React.ReactNode;
}

const ApiErrorComponent = ({
  error,
  defaultMessage = 'apiError_unexpectedError',
  additionalDescription,
}: ApiErrorProps) => {
  const { translate, dynamicTranslate } = useTranslation();

  const projectedError = error as ApiError;
  const errorMessages = projectedError.causes?.length
    ? projectedError.causes.map((message) =>
        dynamicTranslate(`apiError_${message}`, defaultMessage)
      )
    : [translate(defaultMessage)];

  return (
    <>
      {errorMessages.map((message, index) => (
        <Text key={index} style={styles.error}>
          {message}
        </Text>
      ))}
      {additionalDescription}
    </>
  );
};

const styles = StyleSheet.create({
  error: {
    paddingTop: 15,
    paddingHorizontal: 24,
    color: signUpErrorTextColor,
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    textAlign: 'left',
  },
});

export default ApiErrorComponent;
