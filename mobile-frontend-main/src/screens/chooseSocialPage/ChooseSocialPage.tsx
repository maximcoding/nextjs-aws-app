import React, { useMemo, useState } from 'react';
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Checkbox from 'react-native-bouncy-checkbox';

import Button from '../../shared/components/button/Button';
import ApiErrorComponent from '../../shared/components/errors/ApiError';
import SectionHeader from '../../shared/components/sectionHeader/SectionHeader';
import Subheader from '../../shared/components/subheader/Subheader';
import { useTranslation } from '../../shared/context/TranslationContext';
import { pagePickerCheckboxBorder } from '../../styles/colors';
import { appHorizontalPadding } from '../../styles/constants';
import { SocialPage, SocialType } from '../../types/api';
import ApiError from '../../utils/api/apiError';
import withSafeAreaView from '../../utils/withSafeAreaView';
import SocialPageDetails from './SocialPageDetails';
import SocialPageSelect from './SocialPageSelect';

interface ChooseSocialPageProps {
  onPress: (customIntegration: boolean) => void;
  onSelect: React.Dispatch<React.SetStateAction<string | null>>;
  value: string | null;
  options: Array<SocialPage> | null;
  isLoading?: boolean;
  isUpdating?: boolean;
  socialType: SocialType;
  apiError: ApiError | null;
}

const MISSING_PERMISSIONS_URL =
  'https://www.rulrr.com/newsletter/facebook-ads-getting-admin-permissions-for-facebook-business-manager?hideLayout=false';

const ChooseSocialPage = ({
  onPress,
  onSelect,
  value,
  options,
  isLoading,
  isUpdating,
  socialType,
  apiError,
}: ChooseSocialPageProps) => {
  const [fbCustomIntegration, setFbCustomIntegration] = useState(false);
  const { translate } = useTranslation();

  const selectedPage = useMemo(
    () => options?.find((page) => page.pageId === value) || null,
    [options, value]
  );

  const displayPermissionLearnMore =
    apiError?.causes.some(
      (cause) => cause === 'MISSING_PERMISSIONS_TO_BUSINESS'
    ) || false;

  return (
    <View style={styles.main}>
      <Subheader
        title={translate('chooseSocialPage_subheaderTitle')}
        description={translate('chooseSocialPage_subheaderDescription')}
      />

      <View style={styles.container}>
        <SectionHeader
          style={styles.header}
          title={translate('chooseSocialPage_selectHeader')}
          tooltipMessage={translate('chooseSocialPage_tooltip')}
        />
        {apiError && (
          <ApiErrorComponent
            error={apiError}
            defaultMessage="apiError_failedToAddPage"
            additionalDescription={
              displayPermissionLearnMore ? (
                <Pressable
                  onPress={() => Linking.openURL(MISSING_PERMISSIONS_URL)}
                >
                  <Text style={styles.learnMore}>
                    {translate(
                      'apiError_MISSING_PERMISSIONS_TO_BUSINESS_learnMore'
                    )}
                  </Text>
                </Pressable>
              ) : null
            }
          />
        )}
        <SocialPageSelect
          style={styles.selectSection}
          onSelect={onSelect}
          selectedLocationId={value}
          socialPages={options}
          loading={isLoading}
        />

        {displayPermissionLearnMore && (
          <>
            <Text style={styles.checkboxTitle}>
              {translate('chooseSocialPage_checkboxTitle')}
            </Text>
            <Checkbox
              size={20}
              fillColor={pagePickerCheckboxBorder}
              text={translate('chooseSocialPage_checkboxText')}
              innerIconStyle={styles.checkboxIcon}
              textStyle={styles.checkboxText}
              isChecked={fbCustomIntegration}
              onPress={(isChecked: boolean) => {
                setFbCustomIntegration(isChecked);
              }}
              style={styles.checkbox}
            />
          </>
        )}

        <ScrollView>
          <View>
            {!displayPermissionLearnMore && (
              <SocialPageDetails
                pageName={selectedPage?.pageName}
                city={selectedPage?.address?.city}
                state={selectedPage?.address?.state}
                country={selectedPage?.address?.country}
                address={selectedPage?.address?.street}
                socialType={socialType}
              />
            )}
            <Button
              style={styles.button}
              onPress={() => onPress(fbCustomIntegration)}
              title={
                displayPermissionLearnMore
                  ? translate('chooseSocialPage_customIntegrationButton')
                  : translate('continue')
              }
              isLoading={isUpdating}
              disabled={
                !value || (displayPermissionLearnMore && !fbCustomIntegration)
              }
            />
          </View>
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  main: {
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: appHorizontalPadding,
    paddingTop: 20,
  },
  selectSection: {
    marginBottom: 20,
    marginTop: 10,
  },
  button: {
    marginTop: 15,
  },
  learnMore: {
    paddingHorizontal: 24,
    textAlign: 'left',
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    textDecorationLine: 'underline',
  },
  header: {
    marginBottom: 5,
  },
  checkboxTitle: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    marginBottom: 5,
  },
  checkboxIcon: { borderWidth: 2, borderRadius: 7 },
  checkboxText: {
    textDecorationLine: 'none',
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
  },
  checkbox: { marginBottom: 5 },
});

export default withSafeAreaView(ChooseSocialPage);
