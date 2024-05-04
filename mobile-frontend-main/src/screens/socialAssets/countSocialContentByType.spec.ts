import { SocialContent, SocialType } from '../../types/api';
import { countSocialContentByType } from './countSocialContentByType';

describe('countSocialContentByType', () => {
  const contents: SocialContent[] = [
    {
      remoteId: '1',
      link: '<https://www.facebook.com/post1>',
      video: '',
      createTime: '2021-01-01',
      updateTime: '2021-01-02',
      socialType: SocialType.Facebook,
    },
    {
      remoteId: '2',
      link: '<https://www.instagram.com/post2>',
      video: '',
      createTime: '2021-01-02',
      updateTime: '2021-01-03',
      socialType: SocialType.Instagram,
    },
    {
      remoteId: '3',
      link: '<https://www.facebook.com/post3>',
      video: '',
      createTime: '2021-01-03',
      updateTime: '2021-01-04',
      socialType: SocialType.Facebook,
    },
    {
      remoteId: '4',
      link: '<https://www.facebook.com/post4>',
      video: '',
      createTime: '2021-01-04',
      updateTime: '2021-01-05',
      socialType: SocialType.Facebook,
    },
    {
      remoteId: '5',
      link: '<https://www.instagram.com/post5>',
      video: '',
      createTime: '2021-01-05',
      updateTime: '2021-01-06',
      socialType: SocialType.Instagram,
    },
  ];

  it('should return 3 for Facebook type', () => {
    const result = countSocialContentByType(contents, SocialType.Facebook);
    expect(result).toEqual(3);
  });

  it('should return 2 for Instagram type', () => {
    const result = countSocialContentByType(contents, SocialType.Instagram);
    expect(result).toEqual(2);
  });

  it('should return 0 for unknown type', () => {
    const result = countSocialContentByType(contents, 'unknown' as SocialType);
    expect(result).toEqual(0);
  });
});
