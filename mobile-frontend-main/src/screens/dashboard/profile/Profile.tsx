import { useNavigation } from '@react-navigation/native';
import React, { useCallback, useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import Button from '../../../shared/components/button/Button';
import GroupFilter from '../../../shared/components/selectGroup';
import Subheader from '../../../shared/components/subheader/Subheader';
import { useTranslation } from '../../../shared/context/TranslationContext';
import { useUserProfile } from '../../../shared/context/UserProfileContext';
import { dashboardProfileTextColor } from '../../../styles/colors';
import { CompositedStackNavigation } from '../../../types/navigation';
import analyticsProvider from '../../../utils/analyticsProvider';
import withSafeAreaView from '../../../utils/withSafeAreaView';
import SettingsOption from './SettingsOption';

const Profile = () => {
  const { translate } = useTranslation();
  const { navigate } = useNavigation<CompositedStackNavigation>();
  const { userProfile, setSelectedGroupId, selectedGroup } = useUserProfile();

  const onGroupDetailsPress = () => navigate('GroupDetails');

  const onAccountDetailsPress = useCallback(
    () => navigate('AccountDetails'),
    [navigate]
  );

  const onSocialPress = () => navigate('SocialAssets');

  const onStoresPress = useCallback(
    () => navigate('StoresSettings'),
    [navigate]
  );

  const onCreateGroup = () => {
    setSelectedGroupId(null);
    navigate('CreateGroup');
  };

  useEffect(() => {
    const prepare = async () => {
      await analyticsProvider.screenView('Settings');
    };

    prepare();
  }, []);

  return (
    <View style={styles.main}>
      <View>
        <Subheader
          style={styles.subheader}
          title={translate('dashboardProfile_subheaderTitle', {
            name: userProfile.firstName || '',
          })}
          description={translate('dashboardProfile_subheaderDescription')}
          textPosition="left"
          theme="dark"
          styleDescription={styles.stylesSubHeaderTexts}
          styleTitle={styles.stylesSubHeaderTexts}
        >
          <View style={styles.groupContainer}>
            <View style={styles.groupIcons}>
              <GroupFilter />
            </View>
            <View style={styles.createGroupButton}>
              <Button
                title="+"
                onPress={onCreateGroup}
                textStyles={styles.createGroupButtonText}
                style={styles.button}
              />
              <Text style={styles.createGroupText}>
                {translate('dashboardProfile_subheaderCreateGroup')}
              </Text>
            </View>
          </View>
        </Subheader>
      </View>

      <View style={styles.container}>
        {selectedGroup && (
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionHeader}>
              {translate('dashboardProfile_assetsHeader', {
                group: selectedGroup?.businessName || '',
              })}
            </Text>

            <SettingsOption
              style={styles.sectionOption}
              onPress={onGroupDetailsPress}
              label={translate('dashboardProfile_groupDetails')}
            />

            <SettingsOption
              style={styles.sectionOption}
              onPress={onStoresPress}
              label={translate('dashboardProfile_stores')}
            />

            <SettingsOption
              style={styles.sectionOption}
              onPress={onSocialPress}
              label={translate('dashboardProfile_socials')}
            />
          </View>
        )}

        <View style={styles.sectionContainer}>
          <Text style={styles.sectionHeader}>
            {translate('dashboardProfile_accountHeader')}
          </Text>

          <SettingsOption
            style={styles.sectionOption}
            onPress={onAccountDetailsPress}
            label={translate('dashboardProfile_accountDetails')}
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
  groupContainer: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  createGroupButton: {
    flex: 2,
    width: 50,
    height: 50,
    marginTop: 9,
    marginRight: 7,
  },
  button: {
    width: 50,
    height: 50,
    borderRadius: 50,
  },
  groupIcons: {
    flex: 13,
  },
  createGroupButtonText: {
    fontSize: 25,
  },
  createGroupText: {
    color: 'white',
    fontSize: 9,
    marginTop: 8,
    fontFamily: 'Poppins-Regular',
  },
  subheader: {
    height: 180,
    paddingTop: 0,
    paddingHorizontal: 5,
  },
  stylesSubHeaderTexts: {
    paddingHorizontal: 10,
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 30,
  },
  sectionContainer: {
    paddingBottom: 15,
  },
  sectionHeader: {
    fontSize: 16,
    fontFamily: 'Poppins-Medium',
    color: dashboardProfileTextColor,
    paddingBottom: 20,
  },
  sectionOption: {
    paddingHorizontal: 6,
    paddingBottom: 10,
    marginBottom: 10,
  },
});

export default withSafeAreaView(Profile);
