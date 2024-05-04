import React from 'react';
import ContentLoader, { Circle, Rect } from 'react-content-loader/native';
import { StyleSheet, View } from 'react-native';

const StoresLoader = () => {
  return (
    <View style={styles.container}>
      <ContentLoader>
        <Rect x="55" y="8" rx="3" ry="3" width="52" height="6" />
        <Rect x="55" y="26" rx="3" ry="3" width="88" height="6" />
        <Circle cx="20" cy="20" r="20" />

        <Rect x="55" y="78" rx="3" ry="3" width="52" height="6" />
        <Rect x="55" y="96" rx="3" ry="3" width="88" height="6" />
        <Circle cx="20" cy="90" r="20" />
      </ContentLoader>
    </View>
  );
};

export default StoresLoader;

const styles = StyleSheet.create({
  container: {
    height: 120,
    paddingHorizontal: 30,
    marginTop: 20,
  },
});
