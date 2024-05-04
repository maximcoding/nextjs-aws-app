import { Context } from 'aws-lambda';
import { SocialType } from '@prisma/client';

const mockedFacebookClient = {
  getFacebookPagePosts: jest.fn(),
  getInstagramMedia: jest.fn(),
};

jest.mock('@utils/facebook-client', () => {
  const { IGMediaType } = jest.requireActual('@utils/facebook-client');
  return {
    __esModule: true,
    default: () => mockedFacebookClient,
    IGMediaType,
  };
});

import { handler as getLatestSocialContentForGroup } from './';

const facebookPosts = [
  {
    id: 'pageId_fbId1',
    actions: [],
    created_time: new Date('2022-12-15'),
    full_picture: 'urlToPicture',
    message: 'postMessage',
    permalink_url: 'permalink',
    updated_time: new Date('2022-12-15'),
  },
  {
    id: 'pageId_fbId2',
    actions: [],
    created_time: new Date('2022-12-16'),
    full_picture: 'urlToPicture',
    message: 'postMessage',
    permalink_url: 'permalink',
    updated_time: new Date('2022-12-16'),
  },
];

const instagramPosts = [
  {
    id: 'igId1',
    media_type: 'IMAGE',
    permalink: 'permalink',
    thumbnail_url: 'urlToPicture',
    timestamp: new Date('2022-12-14'),
  },
  {
    id: 'igId2',
    media_type: 'VIDEO',
    permalink: 'permalink',
    thumbnail_url: 'urlToPicture',
    timestamp: new Date('2022-12-18'),
    media_url: 'mediaUrl',
  },
];

describe('getLatestSocialContentForGroup', () => {
  const context = {} as Context;
  const callback = jest.fn();

  const group = {
    id: 'group-id',
    socials: [
      {
        accessToken: 'fb-access-token',
        id: 'fb-test-id',
        type: SocialType.facebook,
        socialData: {
          fbUserId: 'test-user-id',
          pageId: 'page-id',
          pageToken: 'page-token',
        },
      },
      {
        accessToken: 'ig-access-token',
        id: 'ig-test-id',
        type: SocialType.instagram,
        socialData: {
          igUserId: 'ig-user-id',
          pageId: 'page-id',
        },
      },
    ],
  };

  const event = {
    arguments: {
      group,
    },
  };

  beforeEach(() => jest.clearAllMocks());
  afterAll(() => jest.clearAllMocks());

  it('returns social content from FB and IG', async () => {
    // given
    mockedFacebookClient.getFacebookPagePosts.mockResolvedValue({
      data: {
        data: facebookPosts,
      },
    });
    mockedFacebookClient.getInstagramMedia.mockResolvedValue({
      data: {
        data: instagramPosts,
      },
    });

    // when
    const result = await getLatestSocialContentForGroup(
      event,
      context,
      callback
    );

    // then
    expect(result?.length).toEqual(4);
    expect(mockedFacebookClient.getFacebookPagePosts).toHaveBeenCalledWith({
      pageId: 'page-id',
      pageAccessToken: 'page-token',
    });
    expect(mockedFacebookClient.getInstagramMedia).toHaveBeenCalledWith({
      accessToken: 'ig-access-token',
      igUserId: 'ig-user-id',
    });
  });

  it('returns social content just from FB, if IG social was not provided', async () => {
    // given
    mockedFacebookClient.getFacebookPagePosts.mockResolvedValue({
      data: {
        data: facebookPosts,
      },
    });
    mockedFacebookClient.getInstagramMedia.mockResolvedValue({
      data: {
        data: instagramPosts,
      },
    });

    // when
    const result = await getLatestSocialContentForGroup(
      {
        arguments: {
          group: {
            ...event.arguments.group,
            socials: [event.arguments.group.socials[0]],
          },
        },
      },
      context,
      callback
    );

    // then
    expect(result?.length).toEqual(2);
    expect(mockedFacebookClient.getFacebookPagePosts).toHaveBeenCalledWith({
      pageId: 'page-id',
      pageAccessToken: 'page-token',
    });
    expect(mockedFacebookClient.getInstagramMedia).not.toHaveBeenCalled();
  });

  it('does not return social content from FB, if FB social is missing critical field', async () => {
    // given
    mockedFacebookClient.getFacebookPagePosts.mockResolvedValue({
      data: {
        data: facebookPosts,
      },
    });
    mockedFacebookClient.getInstagramMedia.mockResolvedValue({
      data: {
        data: instagramPosts,
      },
    });

    // when
    const result = await getLatestSocialContentForGroup(
      {
        arguments: {
          group: {
            ...event.arguments.group,
            socials: [
              {
                accessToken: 'fb-access-token',
                id: 'fb-test-id',
                type: SocialType.facebook,
                socialData: {
                  fbUserId: 'test-user-id',
                  pageToken: 'page-token',
                },
              },
            ],
          },
        },
      },
      context,
      callback
    );

    // then
    expect(result?.length).toEqual(0);
    expect(mockedFacebookClient.getFacebookPagePosts).not.toHaveBeenCalled();
  });

  it('should limit media to given value, returning the latest posts from all sources', async () => {
    // given
    mockedFacebookClient.getFacebookPagePosts.mockResolvedValue({
      data: {
        data: facebookPosts,
      },
    });
    mockedFacebookClient.getInstagramMedia.mockResolvedValue({
      data: {
        data: instagramPosts,
      },
    });

    // when
    const result = await getLatestSocialContentForGroup(
      {
        arguments: {
          group: event.arguments.group,
          limit: 2,
        },
      },
      context,
      callback
    );

    // then
    expect(result?.length).toEqual(2);
    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ remoteId: 'igId2' }),
        expect.objectContaining({ remoteId: 'fbId2' }),
      ])
    );
  });
});
