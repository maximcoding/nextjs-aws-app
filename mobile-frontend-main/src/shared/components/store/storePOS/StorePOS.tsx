import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';

import {
  linkTextColor,
  storePOSManualConnectTextColor,
} from '../../../../styles/colors';
import {
  screenWithScrollHorizontalPadding,
  scrollContainerHorizontalPadding,
} from '../../../../styles/constants';
import { PosConfig } from '../../../../types/api';
import {
  Wizard as WizardType,
  WIZARD_ASYNC_KEY,
} from '../../../../types/asyncStorage';
import withSafeAreaView from '../../../../utils/withSafeAreaView';
import { useTranslation } from '../../../context/TranslationContext';
import useAsyncStorage from '../../../hooks/useAsyncStorage.hook';
import useSearch, { Search } from '../../../hooks/useSearch.hook';
import Button from '../../button/Button';
import Link from '../../link/Link';
import getSelectBoxWidth from '../../selectBox/getSelectBoxWidth';
import SelectBox, { Mode } from '../../selectBox/SelectBox';
import Subheader from '../../subheader/Subheader';
import Wizard, { Body } from '../../wizard';
import FinishCloverIntegrationModal from './FinishCloverIntegrationModal';
import useStorePOS, {
  AvailablePOSItem,
  ParentScreen,
} from './useStorePOS.hook';

interface StorePOSProps {
  parentScreen: ParentScreen;
  onManualConnect: (posType?: string, posImageUrl?: string) => void;
  onPushEventConnect: (pos: PosConfig, posImageUrl: string) => void;
  onLoad?: () => void;
  bottomContent?: React.ReactElement;
  finishCloverIntegration?: boolean;
}

const StorePOS = ({
  onManualConnect,
  onLoad,
  onPushEventConnect,
  parentScreen,
  bottomContent,
  finishCloverIntegration,
}: StorePOSProps) => {
  const { translate } = useTranslation();
  const { width } = useWindowDimensions();

  const {
    availablePOSList,
    isConnectingPOS,
    isLoading,
    handleCloverConnection,
    isCloverPresent,
    cloverIconUrl,
  } = useStorePOS({
    onManualConnect,
    onPushEventConnect,
    parentScreen,
  });

  const { searchedData, searchPhrase, setSearchPhrase } =
    useSearch<AvailablePOSItem>({
      data: availablePOSList,
      searchBy: 'name',
    });

  const { value, setItem, isError } =
    useAsyncStorage<WizardType>(WIZARD_ASYNC_KEY);

  const selectBoxDimensions = useMemo(
    () => ({
      height: 142,
      width: getSelectBoxWidth({
        paddingBetweenSelects: 10,
        selectsInRow: 3,
        minWidth: 100,
        windowWidth: width,
      }),
    }),
    [width]
  );

  const renderSelectBoxes = useCallback(
    () =>
      searchedData.map((pos, index) => (
        <React.Fragment key={`pos-${index}`}>
          <SelectBox
            style={styles.selectBox}
            image={pos.image}
            description={pos.name}
            mode={Mode.Trigger}
            onPress={pos.onPress}
            isSelected={false}
            centerImages
            {...selectBoxDimensions}
          />
        </React.Fragment>
      )),
    [searchedData, selectBoxDimensions]
  );

  useEffect(() => {
    if (onLoad) {
      onLoad();
    }
  }, [onLoad]);

  const [isCloverModalVisible, setIsCloverModalVisible] =
    useState<boolean>(false);

  useEffect(() => {
    setIsCloverModalVisible(
      Boolean(finishCloverIntegration && isCloverPresent)
    );
  }, [finishCloverIntegration, isCloverPresent]);

  return (
    <View style={styles.main}>
      {isConnectingPOS || isLoading ? (
        <ActivityIndicator style={styles.loader} size="large" />
      ) : (
        <>
          <Subheader
            title={translate('storePOS_subheaderTitle')}
            description={translate('storePOS_subheaderDescription')}
          >
            <Search
              value={searchPhrase}
              onChange={setSearchPhrase}
              placeholder={translate('searchPlaceholder')}
            />
          </Subheader>

          <View style={styles.container}>
            <View style={styles.manualConnectContainer}>
              <Text style={styles.manualConnectDescription}>
                {translate('storePOS_manualConnectDescription')}
              </Text>
              <Link
                onPress={() => onManualConnect()}
                text={translate('storePOS_manualConnectLink')}
              />
            </View>

            <ScrollView style={styles.scrollContainer}>
              <View style={styles.posContainer}>{renderSelectBoxes()}</View>
            </ScrollView>

            <Button
              onPress={() => onManualConnect()}
              title={translate('storePOS_manualConnectButton')}
              floating
              style={styles.button}
            />
          </View>
          {bottomContent || null}
        </>
      )}
      {!isError && !value?.connectStore && (
        <Wizard
          header={translate('wizard_connectStore_header')}
          body={<Body text={translate('wizard_connectStore_body')} />}
          button={translate('wizard_connectStore_button')}
          onClose={() =>
            setItem((prevValue) => ({ ...prevValue, connectStore: true }))
          }
        />
      )}
      <FinishCloverIntegrationModal
        visible={isCloverModalVisible}
        closeModal={() => setIsCloverModalVisible(false)}
        onSubmit={async () => {
          await handleCloverConnection();
          setIsCloverModalVisible(false);
        }}
        cloverIconUrl={cloverIconUrl}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  main: {
    flex: 1,
    paddingBottom: 10,
  },
  container: {
    flex: 1,
    paddingTop: 14,
    justifyContent: 'space-between',
  },
  manualConnectContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingBottom: 10,
  },
  manualConnectDescription: {
    fontSize: 12,
    color: storePOSManualConnectTextColor,
    paddingRight: 3,
    fontFamily: 'Poppins-Light',
  },
  scrollContainer: {
    marginHorizontal: screenWithScrollHorizontalPadding,
    paddingHorizontal: scrollContainerHorizontalPadding,
    marginBottom: 80,
  },
  posContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -5,
    marginVertical: -6,
  },
  selectBox: {
    marginHorizontal: 5,
    marginVertical: 6,
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  button: {
    bottom: 0,
    backgroundColor: linkTextColor,
  },
});

export default withSafeAreaView(StorePOS);
