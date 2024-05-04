import { useNavigation } from '@react-navigation/native';
import React, { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import CheckMark from '../../../images/tick-mark-icon.svg';
import Button from '../../../shared/components/button/Button';
import { useTranslation } from '../../../shared/context/TranslationContext';
import { RootStackNavigation } from '../../../types/navigation';
import withSafeAreaView from '../../../utils/withSafeAreaView';

const StoreCreated = () => {
  const { navigate: rootNavigate } = useNavigation<RootStackNavigation>();

  const { translate } = useTranslation();

  const goToDashboard = useCallback(
    () => rootNavigate('Dashboard'),
    [rootNavigate]
  );

  return (
    <View style={styles.container}>
      <CheckMark width={174} height={174} />
      <Text style={styles.text}>
        {translate('createGroup_successPage_title')}
      </Text>
      <Button
        style={styles.button}
        onPress={goToDashboard}
        title={translate('createGroup_successPage_button')}
      />
    </View>
  );
};

export default withSafeAreaView(StoreCreated);

const styles = StyleSheet.create({
  container: {
    marginTop: 185,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    marginTop: 27,
    fontSize: 25,
    textAlign: 'center',
    fontFamily: 'Poppins-Regular',
  },
  button: {
    marginTop: 27,
    paddingHorizontal: 26,
    fontFamily: 'Poppins-Regular',
  },
});
