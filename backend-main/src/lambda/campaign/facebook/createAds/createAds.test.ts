import {
  SocialType,
  AudienceIntegrationType,
  AudienceFilterType,
  AdSetType,
} from '@utils/prisma';
import { Context } from 'aws-lambda';
import ObjectID from 'bson-objectid';
import { SharedAudience, StoreAudience } from '../../../audience/validators';

const facebookMock = {
  createAdSet: jest.fn(),
  createCreatives: jest.fn(),
  createAds: jest.fn(),
};

jest.mock('@utils/facebook-client', () => () => facebookMock);

import { handler as createAds } from './';
import { CreateCreativesParam } from '@utils/facebook-client';

describe('facebook create Ads', () => {
  const callback = jest.fn();

  const context = {} as Context;

  beforeEach(() => jest.resetAllMocks());

  it('should return adsets for every audience', async () => {
    // given
    const event = {
      arguments: {
        address: {
          addressLine: '2 15th St NW',
          city: 'Washington',
        },
        campaignRemoteId: 'remote-campaign-id',
        storeAudience: {
          name: 'Store audience from store store-id',
          integrations: [
            {
              type: AudienceIntegrationType.facebook,
              remoteId: 'returning-audience-remote-id',
            },
          ],
          storeId: new ObjectID().toHexString(),
          id: 'store-audience-id',
          createdAt: new Date('2022-12-17'),
          updatedAt: new Date('2022-12-17'),
        } as StoreAudience,
        sharedAudience: {
          name: 'Shared audience from store store-id',
          integrations: [
            {
              type: AudienceIntegrationType.facebook,
              remoteId: 'new-audience-remote-id',
            },
          ],
          id: 'shared-audience-id',
          filterType: AudienceFilterType.state,
          filterValue: 'FL',
          createdAt: new Date('2022-12-17'),
          updatedAt: new Date('2022-12-17'),
        } as SharedAudience,
        content: [
          {
            id: 'content-1',
            remoteId: 'content-remote-id-1',
            socialType: SocialType.facebook,
            socialData: {
              pageId: 'page-id',
            },
            link: 'url',
            createTime: new Date('2022-12-17'),
            updateTime: new Date('2022-12-17'),
          },
          {
            id: 'content-2',
            remoteId: 'content-remote-id-2',
            socialType: SocialType.facebook,
            socialData: {
              pageId: 'page-id',
            },
            link: 'url',
            createTime: new Date('2022-12-17'),
            updateTime: new Date('2022-12-17'),
          },
        ],
        storeId: new ObjectID().toHexString(),
      },
    };

    facebookMock.createAdSet
      .mockResolvedValueOnce({
        data: {
          id: 'ad-set-remote-id-1',
        },
      })
      .mockResolvedValueOnce({
        data: {
          id: 'ad-set-remote-id-2',
        },
      });
    facebookMock.createCreatives.mockImplementation(
      (params: CreateCreativesParam[]) =>
        Promise.resolve({
          data: params.map(({ postId }) => ({
            postId,
            creativeId: `creative-for-${postId}`,
          })),
        })
    );
    facebookMock.createAds.mockImplementation(({ creativeIds }) => ({
      data: creativeIds.map((creativeId: string) => ({
        creativeId,
        adId: `ad-for-${creativeId}`,
      })),
    }));

    // when
    const result = await createAds(event, context, callback);

    // then
    expect(result).toEqual(
      expect.arrayContaining([
        {
          remoteId: 'ad-set-remote-id-1',
          adSetType: AdSetType.new,
          content: expect.arrayContaining([
            {
              contentId: 'content-1',
              remoteId: 'ad-for-creative-for-content-remote-id-1',
              socialData: {
                creativeId: 'creative-for-content-remote-id-1',
              },
            },
            {
              contentId: 'content-2',
              remoteId: 'ad-for-creative-for-content-remote-id-2',
              socialData: {
                creativeId: 'creative-for-content-remote-id-2',
              },
            },
          ]),
          sharedAudiences: ['shared-audience-id'],
          storeAudiences: [],
        },
        {
          remoteId: 'ad-set-remote-id-2',
          adSetType: AdSetType.returning,
          content: expect.arrayContaining([
            {
              contentId: 'content-1',
              remoteId: 'ad-for-creative-for-content-remote-id-1',
              socialData: {
                creativeId: 'creative-for-content-remote-id-1',
              },
            },
            {
              contentId: 'content-2',
              remoteId: 'ad-for-creative-for-content-remote-id-2',
              socialData: {
                creativeId: 'creative-for-content-remote-id-2',
              },
            },
          ]),
          sharedAudiences: [],
          storeAudiences: ['store-audience-id'],
        },
      ])
    );
  });

  it('should filter out repetetive posts (with the same remote id)', async () => {
    // given
    const event = {
      arguments: {
        address: {
          addressLine: '2 15th St NW',
          city: 'Washington',
        },
        campaignRemoteId: 'remote-campaign-id',
        storeAudience: {
          name: 'Store audience from store store-id',
          integrations: [
            {
              type: AudienceIntegrationType.facebook,
              remoteId: 'returning-audience-remote-id',
            },
          ],
          storeId: new ObjectID().toHexString(),
          id: 'store-audience-id',
          createdAt: new Date('2022-12-17'),
          updatedAt: new Date('2022-12-17'),
        } as StoreAudience,
        sharedAudience: {
          name: 'Shared audience from store store-id',
          integrations: [
            {
              type: AudienceIntegrationType.facebook,
              remoteId: 'new-audience-remote-id',
            },
          ],
          id: 'shared-audience-id',
          filterType: AudienceFilterType.state,
          filterValue: 'FL',
          createdAt: new Date('2022-12-17'),
          updatedAt: new Date('2022-12-17'),
        } as SharedAudience,
        content: [
          {
            id: 'content-1',
            remoteId: 'content-remote-id-1',
            socialType: SocialType.facebook,
            socialData: {
              pageId: 'page-id',
            },
            link: 'url',
            createTime: new Date('2022-12-17'),
            updateTime: new Date('2022-12-17'),
          },
          {
            id: 'content-2',
            remoteId: 'content-remote-id-1',
            socialType: SocialType.facebook,
            socialData: {
              pageId: 'page-id',
            },
            link: 'url',
            createTime: new Date('2022-12-17'),
            updateTime: new Date('2022-12-17'),
          },
        ],
        storeId: new ObjectID().toHexString(),
      },
    };

    facebookMock.createAdSet
      .mockResolvedValueOnce({
        data: {
          id: 'ad-set-remote-id-1',
        },
      })
      .mockResolvedValueOnce({
        data: {
          id: 'ad-set-remote-id-2',
        },
      });
    facebookMock.createCreatives.mockImplementation(
      (params: CreateCreativesParam[]) =>
        Promise.resolve({
          data: params.map(({ postId }) => ({
            postId,
            creativeId: `creative-for-${postId}`,
          })),
        })
    );
    facebookMock.createAds.mockImplementation(({ creativeIds }) => ({
      data: creativeIds.map((creativeId: string) => ({
        creativeId,
        adId: `ad-for-${creativeId}`,
      })),
    }));

    // when
    const result = await createAds(event, context, callback);

    // then
    expect(result).toEqual(
      expect.arrayContaining([
        {
          remoteId: 'ad-set-remote-id-1',
          adSetType: AdSetType.new,
          content: expect.arrayContaining([
            {
              contentId: 'content-1',
              remoteId: 'ad-for-creative-for-content-remote-id-1',
              socialData: {
                creativeId: 'creative-for-content-remote-id-1',
              },
            },
          ]),
          sharedAudiences: ['shared-audience-id'],
          storeAudiences: [],
        },
        {
          remoteId: 'ad-set-remote-id-2',
          adSetType: AdSetType.returning,
          content: expect.arrayContaining([
            {
              contentId: 'content-1',
              remoteId: 'ad-for-creative-for-content-remote-id-1',
              socialData: {
                creativeId: 'creative-for-content-remote-id-1',
              },
            },
          ]),
          sharedAudiences: [],
          storeAudiences: ['store-audience-id'],
        },
      ])
    );
  });
});
