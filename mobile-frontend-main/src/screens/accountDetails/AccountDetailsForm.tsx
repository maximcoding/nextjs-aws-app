import { zodResolver } from '@hookform/resolvers/zod';
import React, { useCallback, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, Text, View } from 'react-native';

import getSchema from '../../schemas/accountDetailsSchema';
import Button from '../../shared/components/button/Button';
import Input from '../../shared/components/input/Input';
import { useTranslation } from '../../shared/context/TranslationContext';
import { useUserProfile } from '../../shared/context/UserProfileContext';
import useApi from '../../shared/hooks/useApi.hook';
import { errorTextColor } from '../../styles/colors';
import { TranslationId } from '../../types/translations';
import authenticator from '../../utils/authenticator';

type FormData = {
  firstName: string;
  lastName: string;
};

interface AccountDetailsFormProps {
  disabled?: boolean;
}

const AccountDetailsForm = ({ disabled }: AccountDetailsFormProps) => {
  const { translate } = useTranslation();
  const { userProfile, setUserProfile } = useUserProfile();
  const { updateUser, error: apiError } = useApi();
  const [updateError, setUpdateError] = useState<TranslationId | null>(null);
  const [isUpdating, setIsUpdating] = useState<boolean>(false);

  const schema = getSchema({
    firstNameEmpty: translate('validation_nameEmpty'),
    lastNameEmpty: translate('validation_nameEmpty'),
  });

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: userProfile.firstName || '',
      lastName: userProfile.lastName || '',
    },
  });

  const onSubmit = useCallback(
    async (values: FormData) => {
      setUpdateError(null);
      setIsUpdating(true);

      const cognitoUpdateResult = await authenticator.updateUser(values);

      if (cognitoUpdateResult && cognitoUpdateResult.isError) {
        setUpdateError(cognitoUpdateResult.message);
        setIsUpdating(false);

        return;
      }

      const updatedUser = await updateUser(values);

      if (updatedUser) {
        setUserProfile({
          firstName: updatedUser.firstName,
          lastName: updatedUser.lastName,
        });
      }

      setIsUpdating(false);
    },
    [updateUser, setUserProfile]
  );

  return (
    <View>
      <Controller
        control={control}
        name="firstName"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            onChange={onChange}
            value={value}
            onBlur={onBlur}
            error={errors.firstName?.message}
            label={translate('firstName')}
            disabled={isUpdating || disabled}
          />
        )}
      />

      <Controller
        control={control}
        name="lastName"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            onChange={onChange}
            value={value}
            onBlur={onBlur}
            error={errors.lastName?.message}
            label={translate('lastName')}
            disabled={isUpdating || disabled}
          />
        )}
      />

      {apiError.updateUser && (
        <Text style={styles.error}>{translate(apiError.updateUser)}</Text>
      )}

      {updateError && (
        <Text style={styles.error}>{translate(updateError)}</Text>
      )}

      <Button
        style={styles.button}
        onPress={handleSubmit(onSubmit)}
        title={translate('save')}
        isLoading={isUpdating}
        disabled={disabled}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  button: {
    marginTop: 20,
  },
  error: {
    fontSize: 12,
    paddingTop: 10,
    fontFamily: 'Poppins-Regular',
    color: errorTextColor,
    textAlign: 'center',
  },
});

export default AccountDetailsForm;
