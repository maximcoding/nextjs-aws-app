import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, Text, View } from 'react-native';

import getSchema from '../../schemas/groupDetailsSchema';
import Button from '../../shared/components/button/Button';
import DeleteModal from '../../shared/components/deleteModal';
import ApiErrorComponent from '../../shared/components/errors/ApiError';
import Input from '../../shared/components/input/Input';
import ProfileRingOption from '../../shared/components/profileRingSelect/ProfileRingOption';
import { chooseImageComponent } from '../../shared/components/profileRingSelect/ProfileRingOptionForFilters';
import Subheader from '../../shared/components/subheader/Subheader';
import { useGroup } from '../../shared/context/GroupContext';
import { useTranslation } from '../../shared/context/TranslationContext';
import { useUserProfile } from '../../shared/context/UserProfileContext';
import {
  groupDetailsAvatarRing,
  groupDetaulsBorder,
} from '../../styles/colors';
import { User } from '../../types/api';
import { RootStackNavigation } from '../../types/navigation';
import withSafeAreaView from '../../utils/withSafeAreaView';

const GroupDetails = () => {
  const { navigate } = useNavigation<RootStackNavigation>();
  const { translate } = useTranslation();
  const {
    selectedGroup,
    refreshUser,
    userProfile,
    setSelectedGroupId,
    setStores,
  } = useUserProfile();
  const { deleteGroup, updateGroup, isFetching, error, clearError } =
    useGroup();

  const [oldName, setOldName] = useState('Group name');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const schema = getSchema({
    tooLong: translate('groupDetails_tooLongNameError'),
    tooShort: translate('groupDetails_tooShortNameError'),
  });

  const setSelectedGroupIdToFirstGroup = (user: User | null) => {
    const [firstGroup] = user?.groups || [];
    setSelectedGroupId(firstGroup?.id || null);

    if (!firstGroup) {
      setStores([]);
    }
  };

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    mode: 'onBlur',
    defaultValues: { name: oldName },
    values: { name: oldName },
  });

  useEffect(() => {
    if (!selectedGroup) {
      return;
    }
    if (!selectedGroup?.businessName) {
      const groupIndex = userProfile.groups.indexOf(selectedGroup);
      setOldName(`# ${groupIndex + 1}`);

      return;
    }
    setOldName(selectedGroup?.businessName);
  }, [selectedGroup, userProfile.groups, clearError]);

  if (!selectedGroup) {
    throw new Error('Selected group do not exists');
  }

  const image = chooseImageComponent({
    image: selectedGroup.avatarUrl ?? null,
    style: styles.imageStyle,
    name: oldName,
    color: groupDetailsAvatarRing,
  });

  const onUpdatePress = (values: { name: string }) => {
    if (!selectedGroup) {
      return;
    }
    updateGroup(
      {
        id: selectedGroup.id,
        businessName: values.name,
      },
      () => refreshUser()
    );
  };

  const onDeletePress = () =>
    deleteGroup(selectedGroup.id, async () => {
      navigate('Dashboard');
      const refreshedUser = await refreshUser();
      setSelectedGroupIdToFirstGroup(refreshedUser);
    });

  const onModalClose = () => {
    setIsDeleteModalOpen(false);
    clearError();
  };

  return (
    <View style={styles.main}>
      <Subheader
        title={translate('groupDetails_subheaderTitle')}
        description={translate('groupDetails_subheaderDescription')}
      />
      {error && !isDeleteModalOpen ? (
        <ApiErrorComponent
          error={error}
          defaultMessage="apiError_FAILED_UPDATE_GROUP"
        />
      ) : null}
      <View style={styles.groupProfileContainer}>
        <ProfileRingOption
          image={image}
          isActive={false}
          label={selectedGroup.businessName ?? oldName}
          onPress={() => null}
          value={'1'}
          theme="light"
          color={groupDetailsAvatarRing}
          size={75}
          numberOfLines={2}
        />
      </View>
      <View style={styles.changeGroupNameContainer}>
        <View style={styles.changeGroupNameTextWrapper}>
          <Text style={styles.changeGroupNameText}>
            {translate('groupDetails_changeGroupName')}
          </Text>
        </View>
        <View style={styles.inputContainer}>
          <Controller
            control={control}
            name="name"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                style={styles.input}
                onChange={onChange}
                value={value}
                onBlur={onBlur}
                error={errors.name?.message}
              />
            )}
          />
        </View>
        <View style={styles.buttonContainer}>
          <Button
            isLoading={isFetching}
            disabled={isFetching}
            title={translate('groupDetails_saveChanges')}
            onPress={handleSubmit(onUpdatePress)}
          />
          <Button
            title={translate('groupDetails_deleteGroup')}
            onPress={() => setIsDeleteModalOpen(true)}
            style={styles.deleteBtn}
            textStyles={styles.deleteBtnTextStyles}
          />
          <DeleteModal
            onClose={onModalClose}
            onDelete={onDeletePress}
            isLoading={isFetching}
            error={error}
            title="groupDetails_deleteModalTitle"
            description="groupDetails_deleteModalDescription"
            defaultError="apiError_FAILED_DELETE_GROUP"
            visible={isDeleteModalOpen}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  main: {
    flex: 1,
  },
  groupProfileContainer: {
    width: '100%',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 20,
    paddingBottom: 30,
    flex: 0,
  },
  imageStyle: {
    width: 75,
    height: 75,
    borderRadius: 50,
    borderWidth: 1,
  },
  changeGroupNameContainer: {
    paddingHorizontal: 25,
    flex: 1,
  },
  changeGroupNameTextWrapper: {
    borderBottomWidth: 2,
    borderColor: groupDetaulsBorder,
    flex: 0,
  },
  changeGroupNameText: {
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
    height: 35,
  },
  inputContainer: { flex: 0 },
  input: {
    marginTop: 10,
  },
  buttonContainer: {
    paddingHorizontal: 10,
    display: 'flex',
    justifyContent: 'flex-end',
    flex: 1,
  },
  deleteBtnTextStyles: {
    color: 'red',
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
  },
  deleteBtn: { backgroundColor: 'transparent' },
});

export default withSafeAreaView(GroupDetails);
