import { RatedSocialContent } from '../validators';
import _orderBy from 'lodash/orderBy';

export const orderSocialContent = (
  socialContent: RatedSocialContent[]
): RatedSocialContent[] => {
  return _orderBy(socialContent, ['rating', 'createTime'], ['desc', 'desc']);
};
