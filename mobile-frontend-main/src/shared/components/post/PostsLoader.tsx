import React from 'react';
import { useWindowDimensions } from 'react-native';

import SelectBoxLoader from '../selectBox/SelectBoxLoader';

interface PostsLoaderProps {
  boxDimensions: {
    width: number;
    height: number;
  };
  horizontalPadding: number;
  verticalPadding: number;
  width?: number;
  height?: number;
}

const PostsLoader = ({
  boxDimensions,
  horizontalPadding,
  verticalPadding,
  width,
  height,
}: PostsLoaderProps) => {
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  return (
    <SelectBoxLoader
      width={width || windowWidth}
      height={height || windowHeight}
      selectBoxWidth={boxDimensions.width}
      selectBoxHeight={boxDimensions.height}
      horizontalPadding={horizontalPadding}
      verticalPadding={verticalPadding}
    />
  );
};

export default PostsLoader;
