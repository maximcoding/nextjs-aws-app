import React from 'react';
import { Image, ImageStyle, StyleProp, StyleSheet, Text } from 'react-native';

import ProfileRingOption from '../profileRingSelect/ProfileRingOption';

interface OptionProps {
  name: string;
  id: string | null;
  isActive: boolean;
  color?: string;
  onPress: (value: string | null) => void;
  image: string | React.ReactElement | null;
  numberOfLines?: number;
  theme: 'light' | 'dark' | undefined;
}

export const chooseImageComponent = ({
  image,
  name,
  style,
  color,
}: {
  image: string | React.ReactElement | null;
  name: string;
  style: StyleProp<ImageStyle>;
  color?: string;
}) => {
  if (typeof image === 'string') {
    return (
      <Image
        source={{
          uri: image,
        }}
        style={[style, { borderColor: color }]}
      />
    );
  }

  if (image === null) {
    const initials = name
      .trim()
      .split(' ')
      .map((namePart) => {
        return namePart[0]?.toUpperCase();
      });
    return <Text>{initials.slice(0, 2)}</Text>;
  }
  // assume that it is component
  return image;
};

const Option = ({
  name,
  id,
  isActive,
  onPress,
  color,
  image,
  numberOfLines,
  theme,
}: OptionProps) => {
  const imageComponent = chooseImageComponent({
    image,
    name,
    style: styles.imageStyle,
    color,
  });

  return (
    <ProfileRingOption
      style={styles.profileRing}
      isActive={isActive}
      color={color}
      label={name}
      value={id}
      onPress={onPress}
      image={imageComponent}
      theme={theme}
      numberOfLines={numberOfLines}
    />
  );
};

export default Option;

const styles = StyleSheet.create({
  profileRing: {
    width: 60,
    marginTop: 10,
    marginLeft: 7,
  },
  imageStyle: {
    width: 50,
    height: 50,
    borderRadius: 50,
    borderWidth: 1,
  },
});
