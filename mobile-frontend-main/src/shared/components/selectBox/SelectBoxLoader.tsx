import React, { useMemo } from 'react';
import ContentLoader, { Rect } from 'react-content-loader/native';

import {
  selectBoxLoaderBackgroundColor,
  selectBoxLoaderForegroundColor,
} from '../../../styles/colors';
import { appHorizontalPadding } from '../../../styles/constants';

interface SelectBoxLoaderProps {
  width: number;
  height: number;
  selectBoxWidth: number;
  selectBoxHeight: number;
  horizontalPadding: number;
  verticalPadding: number;
}

const SelectBoxLoader = ({
  width,
  height,
  selectBoxWidth,
  selectBoxHeight,
  horizontalPadding,
  verticalPadding,
}: SelectBoxLoaderProps) => {
  const renderTwoSelectsByRow = useMemo(() => width < 428, [width]);

  const [x1, x2, x3] = useMemo(
    () => [
      appHorizontalPadding,
      appHorizontalPadding + selectBoxWidth + horizontalPadding,
      appHorizontalPadding + 2 * selectBoxWidth + 2 * horizontalPadding,
    ],
    [selectBoxWidth, horizontalPadding]
  );

  const [y1, y2, y3] = useMemo(
    () => [
      0,
      selectBoxHeight + verticalPadding,
      2 * selectBoxHeight + 2 * verticalPadding,
    ],
    [selectBoxHeight, verticalPadding]
  );

  return (
    <ContentLoader
      speed={2}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      backgroundColor={selectBoxLoaderBackgroundColor}
      foregroundColor={selectBoxLoaderForegroundColor}
    >
      <Rect
        x={x1}
        y={y1}
        rx="10"
        ry="10"
        width={selectBoxWidth}
        height={selectBoxHeight}
      />
      <Rect
        x={x2}
        y={y1}
        rx="10"
        ry="10"
        width={selectBoxWidth}
        height={selectBoxHeight}
      />
      {!renderTwoSelectsByRow && (
        <Rect
          x={x3}
          y={y1}
          rx="10"
          ry="10"
          width={selectBoxWidth}
          height={selectBoxHeight}
        />
      )}

      <Rect
        x={x1}
        y={y2}
        rx="10"
        ry="10"
        width={selectBoxWidth}
        height={selectBoxHeight}
      />
      <Rect
        x={x2}
        y={y2}
        rx="10"
        ry="10"
        width={selectBoxWidth}
        height={selectBoxHeight}
      />
      {!renderTwoSelectsByRow && (
        <Rect
          x={x3}
          y={y2}
          rx="10"
          ry="10"
          width={selectBoxWidth}
          height={selectBoxHeight}
        />
      )}

      <Rect
        x={x1}
        y={y3}
        rx="10"
        ry="10"
        width={selectBoxWidth}
        height={selectBoxHeight}
      />
      <Rect
        x={x2}
        y={y3}
        rx="10"
        ry="10"
        width={selectBoxWidth}
        height={selectBoxHeight}
      />
      {!renderTwoSelectsByRow && (
        <Rect
          x={x3}
          y={y3}
          rx="10"
          ry="10"
          width={selectBoxWidth}
          height={selectBoxHeight}
        />
      )}
    </ContentLoader>
  );
};

export default SelectBoxLoader;
