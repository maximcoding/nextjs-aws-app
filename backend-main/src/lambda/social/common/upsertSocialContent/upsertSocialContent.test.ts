import { Context } from 'aws-lambda';
import ObjectID from 'bson-objectid';
import { PrismaClient, clearAll, getClient, SocialType } from '@utils/prisma';
import { handler as upsertSocialContent } from './';

describe('upsertSocialContent', () => {
  let prismaClient: PrismaClient;

  const context = {} as Context;
  const callback = jest.fn();

  beforeAll(async () => {
    prismaClient = await getClient();
  });

  afterEach(async () => {
    jest.resetAllMocks();
    await clearAll(prismaClient);
  });

  afterAll(() => prismaClient.$disconnect());

  it('saves new content in DB', async () => {
    // given
    const groupId = new ObjectID().toHexString();

    const event = {
      arguments: {
        groupId,
        socialContent: [
          {
            remoteId: 'test-remote-id-001',
            link: 'test-link-001',
            createTime: new Date('2023-07-14'),
            updateTime: new Date('2023-07-14'),
            socialType: SocialType.facebook,
          },
          {
            remoteId: 'test-remote-id-002',
            link: 'test-link-002',
            createTime: new Date('2023-07-14'),
            updateTime: new Date('2023-07-14'),
            socialType: SocialType.facebook,
          },
        ],
      },
    };

    // when
    const result = await upsertSocialContent(
      event,
      context,
      callback,
      prismaClient
    );

    // then
    expect(result).toEqual({
      added: 2,
      updated: 0,
      skipped: 0,
    });

    const contentInDB = await prismaClient.content.count({
      where: {
        groupId,
      },
    });

    expect(contentInDB).toEqual(2);
  });

  it('updates existing content in DB when incoming content has newer update date', async () => {
    // given
    const groupId = new ObjectID().toHexString();

    const existingContent = await prismaClient.content.create({
      data: {
        remoteId: 'test-remote-id-001',
        link: 'existing-test-link-001',
        createTime: new Date('2023-07-14'),
        updateTime: new Date('2023-07-14'),
        socialType: SocialType.facebook,
        groupId,
      },
    });

    const event = {
      arguments: {
        groupId,
        socialContent: [
          {
            remoteId: 'test-remote-id-001',
            link: 'test-link-001',
            createTime: new Date('2023-07-14'),
            updateTime: new Date('2023-07-15'),
            socialType: SocialType.facebook,
          },
          {
            remoteId: 'test-remote-id-002',
            link: 'test-link-002',
            createTime: new Date('2023-07-14'),
            updateTime: new Date('2023-07-14'),
            socialType: SocialType.facebook,
          },
        ],
      },
    };

    // when
    const result = await upsertSocialContent(
      event,
      context,
      callback,
      prismaClient
    );

    // then
    expect(result).toEqual({
      added: 1,
      updated: 1,
      skipped: 0,
    });

    const updatedContent = await prismaClient.content.findUnique({
      where: {
        id: existingContent.id,
      },
    });

    expect(updatedContent).toEqual(
      expect.objectContaining({
        link: 'test-link-001',
      })
    );
  });

  it('updates existing content in DB when incoming content has different image URL', async () => {
    // given
    const groupId = new ObjectID().toHexString();

    const existingContent = await prismaClient.content.create({
      data: {
        remoteId: 'test-remote-id-001',
        link: 'existing-test-link-001',
        image: 'test-image-url-001',
        createTime: new Date('2023-07-14'),
        updateTime: new Date('2023-07-14'),
        socialType: SocialType.facebook,
        groupId,
      },
    });

    const event = {
      arguments: {
        groupId,
        socialContent: [
          {
            remoteId: 'test-remote-id-001',
            link: 'test-link-001',
            image: 'test-image-url-002',
            createTime: new Date('2023-07-14'),
            updateTime: new Date('2023-07-14'),
            socialType: SocialType.facebook,
          },
        ],
      },
    };

    // when
    const result = await upsertSocialContent(
      event,
      context,
      callback,
      prismaClient
    );

    // then
    expect(result).toEqual({
      added: 0,
      updated: 1,
      skipped: 0,
    });

    const updatedContent = await prismaClient.content.findUnique({
      where: {
        id: existingContent.id,
      },
    });

    expect(updatedContent).toEqual(
      expect.objectContaining({
        link: 'test-link-001',
        image: 'test-image-url-002',
      })
    );
  });

  it('skips updating existing content in DB if incoming content has the same update date', async () => {
    // given
    const groupId = new ObjectID().toHexString();

    await prismaClient.content.create({
      data: {
        remoteId: 'test-remote-id-001',
        link: 'existing-test-link-001',
        createTime: new Date('2023-07-14'),
        updateTime: new Date('2023-07-14'),
        socialType: SocialType.facebook,
        groupId,
      },
    });

    const event = {
      arguments: {
        groupId,
        socialContent: [
          {
            remoteId: 'test-remote-id-001',
            link: 'test-link-001',
            createTime: new Date('2023-07-14'),
            updateTime: new Date('2023-07-14'),
            socialType: SocialType.facebook,
          },
          {
            remoteId: 'test-remote-id-002',
            link: 'test-link-002',
            createTime: new Date('2023-07-14'),
            updateTime: new Date('2023-07-14'),
            socialType: SocialType.facebook,
          },
        ],
      },
    };

    // when
    const result = await upsertSocialContent(
      event,
      context,
      callback,
      prismaClient
    );

    // then
    expect(result).toEqual({
      added: 1,
      updated: 0,
      skipped: 1,
    });
  });
});
