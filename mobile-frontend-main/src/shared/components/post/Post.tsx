import React from 'react';
import { Image, StyleSheet } from 'react-native';

import { SinglePageContent } from '../../../types/social';
import SelectBox, { BadgeIcon, Mode } from '../selectBox/SelectBox';

export { Mode } from '../selectBox/SelectBox';

interface PostProps {
  content: SinglePageContent;
  onPress?: (value?: string) => void;
  isSelected: boolean;
  mode: Mode;
  boxDimensions: {
    height: number;
    width: number;
  };
}

const badgeIconMapper = (source: string) =>
  source === 'facebook' ? BadgeIcon.Facebook : BadgeIcon.Instagram;

const Post = ({
  content,
  onPress,
  isSelected,
  boxDimensions,
  mode,
}: PostProps) => {
  return (
    <SelectBox
      style={styles.selectBox}
      key={content.remoteId}
      image={
        <Image
          style={styles.selectBoxImage}
          source={{
            uri: content.imageURL,
            width: boxDimensions.width - 10,
            height: 110,
          }}
        />
      }
      description={content.description}
      mode={mode}
      value={content.remoteId}
      onPress={onPress}
      isSelected={isSelected}
      badgeIcon={badgeIconMapper(content.source)}
      isBadgeVisible
      {...boxDimensions}
    />
  );
};
const styles = StyleSheet.create({
  selectBox: {
    marginHorizontal: 5,
    marginVertical: 6,
  },
  selectBoxImage: {
    borderRadius: 4,
  },
});

export default Post;
