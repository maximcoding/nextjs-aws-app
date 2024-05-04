import { Context } from 'aws-lambda';
import { ErrorCode } from '@utils/errors';
import { SocialType } from '@prisma/client';

const mockedFacebookClient = {
  getLongLivedFacebookUserAccessToken: jest.fn(),
  getFacebookPages: jest.fn(),
};

jest.mock('@utils/facebook-client', () => () => mockedFacebookClient);

import { handler as connectToInstagram } from '.';

describe('connectToInstagram', () => {
  const context = {} as Context;
  const callback = jest.fn();

  const longLivedAccessToken = 'long-lived-access-token';
  const shortLivedAccessToken = 'short-lived-access-token';
  const userId = 'user-id-001';
  const event = {
    arguments: {
      shortLivedAccessToken,
      userId,
    },
  };

  beforeEach(() => jest.clearAllMocks());
  afterAll(() => jest.clearAllMocks());

  beforeEach(() => {
    mockedFacebookClient.getLongLivedFacebookUserAccessToken.mockResolvedValue({
      data: { access_token: longLivedAccessToken },
    });
  });

  it('saves Instagram business account for single page', async () => {
    // given
    const pageName = 'test-page-001';
    const pageAccessToken = 'test-access-token-001';
    const pageId = 'test-page-id-001';
    const instagramBusinessId = 'test-instagram-id-001';

    mockedFacebookClient.getFacebookPages.mockResolvedValue({
      data: {
        data: [
          {
            name: pageName,
            access_token: pageAccessToken,
            id: pageId,
            instagram_business_account: {
              id: instagramBusinessId,
            },
          },
        ],
      },
    });

    // when
    const result = await connectToInstagram(event, context, callback);

    // then
    expect(result).toEqual({
      id: expect.any(String),
      type: SocialType.instagram,
      accessToken: longLivedAccessToken,
      socialData: {
        pageId,
        pageToken: pageAccessToken,
        fbUserId: userId,
        igUserId: instagramBusinessId,
        pageName,
      },
    });
  });

  it('saves Instagram business account when there is only one page with connected Instagram', async () => {
    // given
    const pageName = 'test-page-001';
    const pageAccessToken = 'test-access-token-001';
    const pageId = 'test-page-id-001';
    const instagramBusinessId = 'test-instagram-id-001';

    mockedFacebookClient.getFacebookPages.mockResolvedValue({
      data: {
        data: [
          {
            name: 'test-page-000',
            access_token: 'test-access-token-000',
            id: 'test-page-id-000',
          },
          {
            name: pageName,
            access_token: pageAccessToken,
            id: pageId,
            instagram_business_account: {
              id: instagramBusinessId,
            },
          },
          {
            name: 'test-page-002',
            access_token: 'test-access-token-002',
            id: 'test-page-id-002',
          },
        ],
      },
    });

    // when
    const result = await connectToInstagram(event, context, callback);

    // then
    expect(result).toEqual({
      id: expect.any(String),
      type: SocialType.instagram,
      accessToken: longLivedAccessToken,
      socialData: {
        pageId,
        pageToken: pageAccessToken,
        fbUserId: userId,
        igUserId: instagramBusinessId,
        pageName,
      },
    });
  });

  it('skips fetching Instagram business account for multiple pages with connected Instagram accounts', async () => {
    // given
    mockedFacebookClient.getFacebookPages.mockResolvedValue({
      data: {
        data: [
          {
            name: 'test-page-000',
            access_token: 'test-access-token-000',
            id: 'test-page-id-000',
          },
          {
            name: 'test-page-001',
            accessToken: 'test-access-token-001',
            id: 'test-page-id-001',
            instagram_business_account: {
              id: 'test-instagram-id-001',
            },
          },
          {
            name: 'test-page-002',
            access_token: 'test-access-token-002',
            id: 'test-page-id-002',
          },
          {
            name: 'test-page-003',
            access_token: 'test-access-token-003',
            id: 'test-page-id-003',
            instagram_business_account: {
              id: 'test-instagram-id-003',
            },
          },
        ],
      },
    });

    // when
    const result = await connectToInstagram(event, context, callback);

    // then
    expect(result).toEqual({
      id: expect.any(String),
      type: SocialType.instagram,
      accessToken: longLivedAccessToken,
      socialData: {
        fbUserId: userId,
      },
    });
  });

  it('throws error when there are no pages with connected Instagram accounts fetched', async () => {
    // given
    mockedFacebookClient.getFacebookPages.mockResolvedValue({
      data: {
        data: [
          {
            name: 'test-page-000',
            access_token: 'test-access-token-000',
            id: 'test-page-id-000',
          },
          {
            name: 'test-page-002',
            access_token: 'test-access-token-002',
            id: 'test-page-id-002',
          },
        ],
      },
    });

    // when
    await connectToInstagram(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: ErrorCode.MISSING_FACEBOOK_PAGE_WITH_INSTAGRAM_ACCOUNT,
      }),
      expect.anything()
    );
  });
});
