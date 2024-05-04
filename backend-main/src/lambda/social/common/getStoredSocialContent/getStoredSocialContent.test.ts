import { SocialContent } from '../../SocialDTO';
import { Context } from 'aws-lambda';
import { SocialType, User, PrismaClient, getClient } from '@utils/prisma';
import { handler as getSocialContent } from '.';

const cognitoId = `test-user-${Math.random()}`;
let user: User | null = null;

const getEvent = (args: { groupId: string; contentRemoteIds?: string[] }) => ({
  arguments: {
    groupId: args.groupId,
    contentRemoteIds: args.contentRemoteIds,
  },
});

describe('getStoredSocialContent', () => {
  let prisma: PrismaClient;

  const context = {} as Context;

  const callback = jest.fn();

  beforeAll(async () => {
    prisma = await getClient();
    user = await prisma.user.create({
      data: {
        email: 'email@email.com',
        cognitoId,
      },
    });
  });

  afterEach(() => {
    callback.mockReset();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  const getGroupId = async () => {
    if (!user) {
      throw new Error('User not initialized');
    }
    const group = await prisma.group.create({
      data: {
        ownerId: user?.id,
      },
    });

    return group.id;
  };

  it('should return SocialContent for group', async () => {
    // given
    const groupId = await getGroupId();
    const event = getEvent({ groupId });
    await prisma.content.createMany({
      data: [
        {
          groupId,
          remoteId: 'remote-id-1',
          image: 'url-to-image-1',
          video: null,
          message: 'message-1',
          link: 'url-1',
          createTime: new Date('2011-11-11'),
          updateTime: new Date('2011-12-11'),
          socialType: SocialType.facebook,
          socialData: {},
        },
        {
          groupId,
          remoteId: 'remote-id-2',
          image: 'url-to-image-2',
          video: 'video-2',
          message: 'message-2',
          link: 'url-2',
          createTime: new Date('2011-11-12'),
          updateTime: new Date('2011-12-12'),
          socialType: SocialType.instagram,
          socialData: {},
        },
      ],
    });

    // when
    const content = await getSocialContent(event, context, callback, prisma);

    // then
    const expectedResponse: SocialContent[] = [
      {
        id: expect.anything(),
        remoteId: 'remote-id-1',
        image: 'url-to-image-1',
        video: null,
        message: 'message-1',
        link: 'url-1',
        createTime: new Date('2011-11-11'),
        updateTime: new Date('2011-12-11'),
        socialType: SocialType.facebook,
        socialData: {
          pageId: null,
          igUserId: null,
        },
      },
      {
        id: expect.anything(),
        remoteId: 'remote-id-2',
        image: 'url-to-image-2',
        video: 'video-2',
        message: 'message-2',
        link: 'url-2',
        createTime: new Date('2011-11-12'),
        updateTime: new Date('2011-12-12'),
        socialType: SocialType.instagram,
        socialData: {
          pageId: null,
          igUserId: null,
        },
      },
    ];

    expect(content).toEqual(expectedResponse);
  });

  it('should return SocialContent for contents remote ids', async () => {
    // given
    const groupId = await getGroupId();
    const remoteId = `remote-id-${Math.random()}`;
    await prisma.content.create({
      data: {
        groupId,
        remoteId: remoteId,
        image: 'url-to-image-1',
        video: null,
        message: 'message-1',
        link: 'url-1',
        createTime: new Date('2011-11-11'),
        updateTime: new Date('2011-12-11'),
        socialType: SocialType.facebook,
        socialData: {},
      },
    });
    await prisma.content.create({
      data: {
        groupId,
        remoteId: `different-remote-id-1-${Math.random()}`,
        image: 'url-to-image-1',
        video: null,
        message: 'message-1',
        link: 'url-1',
        createTime: new Date('2011-11-11'),
        updateTime: new Date('2011-12-11'),
        socialType: SocialType.facebook,
        socialData: {},
      },
    });

    const event = getEvent({
      groupId,
      contentRemoteIds: [remoteId],
    });

    // when
    const content = await getSocialContent(event, context, callback, prisma);

    // then
    expect(content?.length).toEqual(1);
    expect(content).toEqual([
      expect.objectContaining({
        id: expect.anything(),
        remoteId: remoteId,
        image: 'url-to-image-1',
        video: null,
        message: 'message-1',
        link: 'url-1',
        createTime: new Date('2011-11-11'),
        updateTime: new Date('2011-12-11'),
        socialType: SocialType.facebook,
        socialData: {
          pageId: null,
          igUserId: null,
        },
      }),
    ]);
  });
});
