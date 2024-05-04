import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';

import { newsletterBackgroundColor } from '../../../styles/colors';
import withSafeAreaView from '../../../utils/withSafeAreaView';

const RULRR_NEWSLETTER_URL = 'https://www.rulrr.com/newsletter?hideLayout=true';
const ORIGIN = '*';

const Newsletter = () => {
  const [isLoading, setIsLoading] = useState(false);

  return (
    <View style={styles.container}>
      <WebView
        originWhitelist={[ORIGIN]}
        source={{ uri: RULRR_NEWSLETTER_URL }}
        onLoadEnd={() => setIsLoading(false)}
        onLoadStart={() => setIsLoading(true)}
        allowsBackForwardNavigationGestures
      />
      {isLoading && <ActivityIndicator size={'large'} style={styles.loading} />}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: newsletterBackgroundColor,
  },
  loading: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default withSafeAreaView(Newsletter);
