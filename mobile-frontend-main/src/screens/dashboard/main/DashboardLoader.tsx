import React from 'react';
import ContentLoader, { Circle, Rect } from 'react-content-loader/native';
import { StyleSheet, View } from 'react-native';

const DashboardLoader = () => {
  return (
    <View style={styles.container}>
      <ContentLoader>
        <Rect x="0" y="0" rx="0" ry="0" width="100%" height="180" />

        <Rect x="24" y="18" rx="0" ry="0" width="117" height="17" />
        <Rect x="24" y="45" rx="0" ry="0" width="185" height="17" />

        <Circle cx="45" cy="105" r="25" />
        <Rect x="24" y="140" rx="0" ry="0" width="45" height="12" />

        <Circle cx="110" cy="105" r="25" />
        <Rect x="90" y="140" rx="0" ry="0" width="45" height="12" />

        <Circle cx="175" cy="105" r="25" />
        <Rect x="156" y="140" rx="0" ry="0" width="45" height="12" />

        <Rect x="24" y="200" rx="10" ry="10" width="65" height="27" />
        <Rect x="95" y="200" rx="10" ry="10" width="81" height="27" />
        <Rect x="183" y="200" rx="10" ry="10" width="81" height="27" />
        <Rect x="271" y="200" rx="10" ry="10" width="81" height="27" />

        <Rect x="24" y="250" rx="10" ry="10" width="88%" height="115" />
        <Rect x="24" y="380" rx="10" ry="10" width="88%" height="200" />
      </ContentLoader>
    </View>
  );
};

export default DashboardLoader;

const styles = StyleSheet.create({
  container: {
    height: '100%',
    paddingHorizontal: 0,
    marginTop: 20,
  },
});
