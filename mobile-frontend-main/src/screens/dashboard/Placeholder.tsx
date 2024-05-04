import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import Button from '../../shared/components/button/Button';
import {
  dashboardPlaceholderDescriptionTextColor,
  dashboardPlaceholderTitleTextColor,
} from '../../styles/colors';
import { tabBarHeight } from '../../styles/constants';

interface PlaceholderProps {
  title: string;
  description: string;
  buttonText: string;
  onPress: () => void;
  image: React.ReactNode;
}

const Placeholder = ({
  title,
  description,
  buttonText,
  onPress,
  image,
}: PlaceholderProps) => {
  return (
    <View style={styles.main}>
      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.container}
      >
        <View style={styles.imageContainer}>{image}</View>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
        <Button onPress={onPress} title={buttonText} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  main: {
    flex: 1,
  },
  scrollContainer: {
    paddingHorizontal: 54,
  },
  container: {
    paddingTop: 20,
    paddingBottom: tabBarHeight + 10,
    flexGrow: 1,
    justifyContent: 'center',
  },
  imageContainer: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 15,
    height: 160,
  },
  title: {
    fontSize: 16,
    fontFamily: 'Poppins-Medium',
    color: dashboardPlaceholderTitleTextColor,
    textAlign: 'center',
    paddingBottom: 15,
  },
  description: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: dashboardPlaceholderDescriptionTextColor,
    textAlign: 'center',
    paddingBottom: 15,
  },
});

export default Placeholder;
