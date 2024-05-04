import { SocialContent, SocialType } from '../../types/api';
import { countPostsFromPeriod } from './countSocialContentByType';

describe('countPostsFromPeriod', () => {
  const contents: SocialContent[] = [
    {
      remoteId: '1',
      link: '<https://example.com/1>',
      video: '<https://example.com/1.mp4>',
      createTime: '2022-01-01T00:00:00.000Z',
      updateTime: '2022-01-01T00:00:00.000Z',
      socialType: SocialType.Facebook,
    },
    {
      remoteId: '2',
      link: '<https://example.com/2>',
      video: '<https://example.com/2.mp4>',
      createTime: '2022-01-02T00:00:00.000Z',
      updateTime: '2022-01-02T00:00:00.000Z',
      socialType: SocialType.Instagram,
    },
    {
      remoteId: '3',
      link: '<https://example.com/3>',
      video: '<https://example.com/3.mp4>',
      createTime: '2022-01-03T00:00:00.000Z',
      updateTime: '2022-01-03T00:00:00.000Z',
      socialType: SocialType.Facebook,
    },
    {
      remoteId: '4',
      link: '<https://example.com/4>',
      video: '<https://example.com/4.mp4>',
      createTime: '2022-01-04T00:00:00.000Z',
      updateTime: '2022-01-04T00:00:00.000Z',
      socialType: SocialType.Instagram,
    },
  ];

  it('should count posts from the last 3 days for Facebook', () => {
    const result = countPostsFromPeriod({
      contents,
      type: SocialType.Facebook,
      numberOfDays: 3,
      fromDate: new Date('2022-01-02T00:00:00.000Z'),
    });

    expect(result).toEqual(1);
  });

  it('should count posts from the last 2 days for Instagram', () => {
    const result = countPostsFromPeriod({
      contents,
      type: SocialType.Instagram,
      numberOfDays: 2,
      fromDate: new Date('2022-01-03T00:00:00.000Z'),
    });

    expect(result).toEqual(1);
  });

  it('should return 0 if there are no posts of the given type', () => {
    const result = countPostsFromPeriod({
      contents,
      type: SocialType.Instagram,
      numberOfDays: 3,
      fromDate: new Date('2022-01-01T00:00:00.000Z'),
    });

    expect(result).toEqual(0);
  });
});
