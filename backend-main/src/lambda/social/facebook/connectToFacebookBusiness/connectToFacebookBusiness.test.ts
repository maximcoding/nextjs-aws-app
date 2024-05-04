import { Context } from 'aws-lambda';
import { SocialType } from '@prisma/client';
import { ErrorCode } from '@utils/errors';

const mockedFacebookClient = {
  getLongLivedFacebookUserAccessToken: jest.fn(),
  getFacebookPages: jest.fn(),
};

jest.mock('@utils/facebook-client', () => () => mockedFacebookClient);

import { handler as connectToFacebookBusiness } from '.';

describe('connectToFacebookBusiness', () => {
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

  it('skips claiming page for single page', async () => {
    // given
    const pageId = 'test-page-id-001';
    const pageName = 'test-page-name-001';
    const pageAccessToken = 'page-access-token-001';

    mockedFacebookClient.getFacebookPages.mockResolvedValue({
      data: {
        data: [
          {
            id: pageId,
            name: pageName,
            access_token: pageAccessToken,
          },
        ],
      },
    });

    // when
    const result = await connectToFacebookBusiness(event, context, callback);

    // then
    expect(result).toEqual({
      id: expect.anything(),
      type: SocialType.facebook,
      accessToken: longLivedAccessToken,
      socialData: {
        fbUserId: 'user-id-001',
      },
    });
  });

  it('skips claiming page when multiple pages are available', async () => {
    // given
    mockedFacebookClient.getFacebookPages.mockResolvedValue({
      data: {
        data: [
          {
            id: 'test-page-id-001',
            name: 'test-page-name-001',
            access_token: 'page-access-token-001',
          },
          {
            id: 'test-page-id-002',
            name: 'test-page-name-002',
            access_token: 'page-access-token-002',
          },
        ],
      },
    });

    // when
    const result = await connectToFacebookBusiness(event, context, callback);

    // then
    expect(result).toEqual({
      id: expect.anything(),
      type: SocialType.facebook,
      accessToken: longLivedAccessToken,
      socialData: {
        fbUserId: 'user-id-001',
      },
    });
  });

  it('throws error when missing page', async () => {
    // given
    mockedFacebookClient.getFacebookPages.mockResolvedValue({
      data: {
        data: [],
      },
    });

    // when
    await connectToFacebookBusiness(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: ErrorCode.MISSING_FACEBOOK_PAGE,
      }),
      expect.anything()
    );
  });
});
