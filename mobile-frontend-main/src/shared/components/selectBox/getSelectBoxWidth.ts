import { appHorizontalPadding } from '../../../styles/constants';

interface GetSelectBoxWidthParams {
  paddingBetweenSelects: number;
  selectsInRow: number;
  minWidth: number;
  windowWidth: number;
}

const getSelectBoxWidth = ({
  paddingBetweenSelects,
  selectsInRow,
  minWidth,
  windowWidth,
}: GetSelectBoxWidthParams): number => {
  const horizontalPadding = appHorizontalPadding * 2;
  const totalPaddingBetweenSelects = paddingBetweenSelects * (selectsInRow - 1);

  const widthBySelectsInRow =
    (windowWidth - horizontalPadding - totalPaddingBetweenSelects) /
    selectsInRow;

  if (widthBySelectsInRow >= minWidth) {
    return widthBySelectsInRow;
  }

  return getSelectBoxWidth({
    paddingBetweenSelects,
    selectsInRow: selectsInRow - 1,
    minWidth,
    windowWidth,
  });
};

export default getSelectBoxWidth;
