import { Context } from 'aws-lambda';
import { SocialType } from '@prisma/client';

const mockedFacebookClient = {
  getFacebookUserId: jest.fn(),
  getFacebookPages: jest.fn(),
  getPagingAllPagesData: jest.fn(),
};

jest.mock('@utils/facebook-client', () => () => mockedFacebookClient);

import { handler as getFacebookPages } from './';

describe('getFacebookPages', () => {
  const context = {} as Context;
  const callback = jest.fn();

  const social = {
    accessToken: 'social-access-token',
    id: 'social-test-id',
    type: SocialType.facebook,
    socialData: {
      fbUserId: 'test-user-id',
    },
  };
  const event = {
    arguments: {
      social,
      withInstagram: false,
    },
  };

  beforeEach(() => jest.clearAllMocks());
  afterAll(() => jest.clearAllMocks());

  it('returns pages from single call', async () => {
    // given
    mockedFacebookClient.getFacebookPages.mockResolvedValue({
      data: {
        data: [
          {
            name: 'test-page-001',
            access_token: 'test-page-token-001',
            id: 'test-page-id-001',
            location: {
              city: 'test-city',
              country: 'test-country',
              state: 'test-state',
              street: 'test-street',
            },
          },
          {
            name: 'test-page-002',
            access_token: 'test-page-token-002',
            id: 'test-page-id-002',
          },
        ],
      },
    });

    // when
    const result = await getFacebookPages(event, context, callback);

    // then
    expect(result).toEqual([
      {
        pageId: 'test-page-id-001',
        pageName: 'test-page-001',
        address: {
          city: 'test-city',
          country: 'test-country',
          state: 'test-state',
          street: 'test-street',
        },
      },
      {
        pageId: 'test-page-id-002',
        pageName: 'test-page-002',
      },
    ]);

    expect(mockedFacebookClient.getFacebookUserId).not.toBeCalled();
    expect(mockedFacebookClient.getPagingAllPagesData).not.toBeCalled();
  });

  it('returns pages including pagination', async () => {
    // given
    mockedFacebookClient.getFacebookPages.mockResolvedValue({
      data: {
        data: [
          {
            name: 'test-page-001',
            access_token: 'test-page-token-001',
            id: 'test-page-id-001',
            location: {
              city: 'test-city',
              country: 'test-country',
              state: 'test-state',
              street: 'test-street',
            },
          },
        ],
        paging: {
          next: 'url-to-fetch-next-page-of-data-001',
        },
      },
    });

    mockedFacebookClient.getPagingAllPagesData.mockResolvedValue([
      {
        data: [
          {
            name: 'test-page-002',
            access_token: 'test-page-token-002',
            id: 'test-page-id-002',
          },
        ],
        paging: {
          next: 'url-to-fetch-next-page-of-data-002',
        },
      },
      {
        data: [
          {
            name: 'test-page-003',
            access_token: 'test-page-token-003',
            id: 'test-page-id-003',
            location: {
              city: 'test-city',
              country: 'test-country',
              state: 'test-state',
              street: 'test-street',
            },
          },
        ],
      },
    ]);

    // when
    const result = await getFacebookPages(event, context, callback);

    // then
    expect(result).toEqual([
      {
        pageId: 'test-page-id-001',
        pageName: 'test-page-001',
        address: {
          city: 'test-city',
          country: 'test-country',
          state: 'test-state',
          street: 'test-street',
        },
      },
      {
        pageId: 'test-page-id-002',
        pageName: 'test-page-002',
      },
      {
        pageId: 'test-page-id-003',
        pageName: 'test-page-003',
        address: {
          city: 'test-city',
          country: 'test-country',
          state: 'test-state',
          street: 'test-street',
        },
      },
    ]);

    expect(mockedFacebookClient.getFacebookUserId).not.toBeCalled();
  });

  it('fetches Facebook user id if is missing in social', async () => {
    // given
    mockedFacebookClient.getFacebookUserId.mockResolvedValue({
      data: { id: 'fetched-user-id' },
    });

    mockedFacebookClient.getFacebookPages.mockResolvedValue({
      data: {
        data: [
          {
            name: 'test-page-001',
            access_token: 'test-page-token-001',
            id: 'test-page-id-001',
          },
        ],
      },
    });

    const eventWithoutUserId = {
      arguments: {
        ...event.arguments,
        social: {
          ...event.arguments.social,
          socialData: undefined,
        },
      },
    };

    // when
    await getFacebookPages(eventWithoutUserId, context, callback);

    // then
    expect(mockedFacebookClient.getFacebookUserId).toBeCalled();
  });

  it('returns pages with Instagram account', async () => {
    // given
    mockedFacebookClient.getFacebookPages.mockResolvedValue({
      data: {
        data: [
          {
            name: 'test-page-001',
            access_token: 'test-page-token-001',
            id: 'test-page-id-001',
            location: {
              city: 'test-city',
              country: 'test-country',
              state: 'test-state',
              street: 'test-street',
            },
            instagram_business_account: {
              id: 'instagram-id-001',
            },
          },
          {
            name: 'test-page-002',
            access_token: 'test-page-token-002',
            id: 'test-page-id-002',
          },
        ],
        paging: {
          next: 'url-to-fetch-next-page-of-data-001',
        },
      },
    });

    mockedFacebookClient.getPagingAllPagesData.mockResolvedValue([
      {
        data: [
          {
            name: 'test-page-003',
            access_token: 'test-page-token-003',
            id: 'test-page-id-003',
            instagram_business_account: {
              id: 'instagram-id-003',
            },
          },
        ],
        paging: {
          next: 'url-to-fetch-next-page-of-data-002',
        },
      },
      {
        data: [
          {
            name: 'test-page-004',
            access_token: 'test-page-token-004',
            id: 'test-page-id-004',
            location: {
              city: 'test-city',
              country: 'test-country',
              state: 'test-state',
              street: 'test-street',
            },
          },
        ],
      },
    ]);

    const eventWithInstagram = {
      arguments: {
        ...event.arguments,
        withInstagram: true,
      },
    };

    // when
    const result = await getFacebookPages(
      eventWithInstagram,
      context,
      callback
    );

    // then
    expect(result).toEqual([
      {
        pageId: 'test-page-id-001',
        pageName: 'test-page-001',
        address: {
          city: 'test-city',
          country: 'test-country',
          state: 'test-state',
          street: 'test-street',
        },
      },
      {
        pageId: 'test-page-id-003',
        pageName: 'test-page-003',
      },
    ]);
  });
});
