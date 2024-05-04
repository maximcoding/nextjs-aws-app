import { differenceInDays, isAfter } from 'date-fns';

import { SocialContent, SocialType } from '../../types/api';

export const countSocialContentByType = (
  contents: SocialContent[],
  type: SocialType
) => {
  return contents.filter((content) => content.socialType === type).length;
};

export type CountPostsFromPeriodParams = {
  contents: SocialContent[];
  type: SocialType;
  numberOfDays: number;
  fromDate: Date;
};

export const countPostsFromPeriod = ({
  contents,
  numberOfDays,
  type,
  fromDate,
}: CountPostsFromPeriodParams) => {
  return contents.filter(
    (content) =>
      content.socialType === type &&
      isAfter(fromDate, new Date(content.createTime)) &&
      differenceInDays(new Date(content.createTime), fromDate) <= numberOfDays
  ).length;
};
