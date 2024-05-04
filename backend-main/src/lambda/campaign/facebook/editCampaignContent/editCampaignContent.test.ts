import {
  AdSetType,
  CampaignStatus,
  PaymentStatus,
  SocialType,
} from '@utils/prisma';
import { Context } from 'aws-lambda';

const facebookMock = {
  createAdSet: jest.fn(),
  createCreatives: jest.fn(),
  createAds: jest.fn(),
  deactivateAds: jest.fn(),
};

jest.mock('@utils/facebook-client', () => () => facebookMock);

import { handler as editCampaignContent } from '.';
import { CreateCreativesParam } from '@utils/facebook-client';

describe('edit campaign content', () => {
  const callback = jest.fn();

  const context = {} as Context;

  beforeEach(() => jest.resetAllMocks());

  it('should return ads to update', async () => {
    // given
    const event = {
      arguments: {
        campaign: {
          shouldPauseFacebookCampaign: false,
          status: CampaignStatus.active,
          budget: '20000',
          id: 'campaignId',
          name: 'campaignName',
          storeId: 'store-id',
          paymentStatus: PaymentStatus.done,
          adSets: [
            {
              adSetType: AdSetType.new,
              id: 'adSet1',
              remoteId: 'adSetRemote1',
              content: [
                {
                  id: 'ad-1-1',
                  contentId: 'ad-content-id-1',
                  remoteId: 'ad-1-1-remoteId',
                },
                {
                  id: 'ad-1-2',
                  contentId: 'ad-content-id-2',
                  remoteId: 'ad-1-2-remoteId',
                },
              ],
            },
            {
              adSetType: AdSetType.returning,
              id: 'adSet2',
              remoteId: 'adSetRemote2',
              content: [
                {
                  id: 'ad-2-1',
                  contentId: 'ad-content-id-1',
                  remoteId: 'ad-2-1-remoteId',
                },
                {
                  id: 'ad-2-2',
                  contentId: 'ad-content-id-2',
                  remoteId: 'ad-2-2-remoteId',
                },
              ],
            },
          ],
        },
        socialContent: [
          // left as it was
          {
            id: 'ad-content-id-1',
            remoteId: 'remote-id-1',
            link: 'link',
            createTime: new Date('2022-12-17'),
            updateTime: new Date('2022-12-17'),
            socialType: SocialType.facebook,
            socialData: {
              pageId: 'page-id',
            },
          },
          // new content
          {
            id: 'ad-content-id-3',
            remoteId: 'remote-id-3',
            link: 'link2',
            createTime: new Date('2022-12-17'),
            updateTime: new Date('2022-12-17'),
            socialType: SocialType.facebook,
            socialData: {
              pageId: 'page-id',
            },
          },
        ],
      },
    };

    facebookMock.deactivateAds.mockResolvedValue({ data: [] });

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
    const result = await editCampaignContent(event, context, callback);

    // then
    expect(result).toEqual({
      toAdd: [
        expect.objectContaining({
          contentId: 'ad-content-id-3',
          adSetId: 'adSet1',
        }),
        expect.objectContaining({
          contentId: 'ad-content-id-3',
          adSetId: 'adSet2',
        }),
      ],
      toRemove: [
        {
          id: 'ad-1-2',
          contentId: 'ad-content-id-2',
          remoteId: 'ad-1-2-remoteId',
          adSetId: 'adSet1',
        },
        {
          id: 'ad-2-2',
          contentId: 'ad-content-id-2',
          remoteId: 'ad-2-2-remoteId',
          adSetId: 'adSet2',
        },
      ],
    });
  });

  it('should ignore redundant content to update (with the same remote_id)', async () => {
    // given
    const event = {
      arguments: {
        campaign: {
          status: CampaignStatus.active,
          budget: '20000',
          id: 'campaignId',
          name: 'campaignName',
          storeId: 'store-id',
          paymentStatus: PaymentStatus.done,
          shouldPauseFacebookCampaign: false,
          adSets: [
            {
              adSetType: AdSetType.new,
              id: 'adSet1',
              remoteId: 'adSetRemote1',
              content: [
                {
                  id: 'ad-1-1',
                  contentId: 'ad-content-id-1',
                  remoteId: 'ad-1-1-remoteId',
                },
                {
                  id: 'ad-1-2',
                  contentId: 'ad-content-id-2',
                  remoteId: 'ad-1-2-remoteId',
                },
              ],
            },
            {
              adSetType: AdSetType.returning,
              id: 'adSet2',
              remoteId: 'adSetRemote2',
              content: [
                {
                  id: 'ad-2-1',
                  contentId: 'ad-content-id-1',
                  remoteId: 'ad-2-1-remoteId',
                },
                {
                  id: 'ad-2-2',
                  contentId: 'ad-content-id-2',
                  remoteId: 'ad-2-2-remoteId',
                },
              ],
            },
          ],
        },
        socialContent: [
          // left as it was
          {
            id: 'ad-content-id-1',
            remoteId: 'remote-id-1',
            link: 'link',
            createTime: new Date('2022-12-17'),
            updateTime: new Date('2022-12-17'),
            socialType: SocialType.facebook,
            socialData: {
              pageId: 'page-id',
            },
          },
          // new content
          {
            id: 'ad-content-id-3',
            remoteId: 'remote-id-3',
            link: 'link2',
            createTime: new Date('2022-12-17'),
            updateTime: new Date('2022-12-17'),
            socialType: SocialType.facebook,
            socialData: {
              pageId: 'page-id',
            },
          },
          // new content but with the same remote id
          {
            id: 'ad-content-id-3',
            remoteId: 'remote-id-3',
            link: 'link2',
            createTime: new Date('2022-12-17'),
            updateTime: new Date('2022-12-17'),
            socialType: SocialType.facebook,
            socialData: {
              pageId: 'page-id',
            },
          },
        ],
      },
    };

    facebookMock.deactivateAds.mockResolvedValue({ data: [] });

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
    const result = await editCampaignContent(event, context, callback);

    // then
    expect(result).toEqual({
      toAdd: [
        expect.objectContaining({
          contentId: 'ad-content-id-3',
          adSetId: 'adSet1',
        }),
        expect.objectContaining({
          contentId: 'ad-content-id-3',
          adSetId: 'adSet2',
        }),
      ],
      toRemove: [
        {
          id: 'ad-1-2',
          contentId: 'ad-content-id-2',
          remoteId: 'ad-1-2-remoteId',
          adSetId: 'adSet1',
        },
        {
          id: 'ad-2-2',
          contentId: 'ad-content-id-2',
          remoteId: 'ad-2-2-remoteId',
          adSetId: 'adSet2',
        },
      ],
    });
  });
});
