import { RatedSocialContent, SocialContent } from '../validators';

export const rateContent = (
  contentArray: SocialContent[]
): RatedSocialContent[] => {
  return contentArray.map((content) => ({ ...content, rating: 1 }));
};
