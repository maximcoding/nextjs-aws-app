import { Context } from 'aws-lambda';
import { PrismaClient, SocialType, getClient } from '@utils/prisma';

import { handler as saveSocial, SaveSocialEvent } from './';
import ObjectID from 'bson-objectid';
import { ZodError } from 'zod';

let prisma: PrismaClient;

describe('saveSocial', () => {
  const callback = jest.fn();

  const context = {} as Context;

  beforeAll(async () => {
    prisma = await getClient();
  });

  afterEach(() => {
    callback.mockReset();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should create and return social connection for group', async () => {
    // given
    const group = await prisma.group.create({
      data: {
        ownerId: new ObjectID().toHexString(),
      },
    });
    const socialId = new ObjectID().toHexString();
    const event = {
      arguments: {
        groupId: group.id,
        social: {
          id: socialId,
          type: SocialType.facebook,
          accessToken: 'access-token',
        },
      },
    };

    // when
    const result = await saveSocial(event, context, callback, prisma);

    // then
    const updatedGroup = await prisma.group.findUnique({
      where: {
        id: group.id,
      },
    });

    expect(result).toEqual({
      id: socialId,
      type: SocialType.facebook,
      accessToken: 'access-token',
    });

    expect(updatedGroup?.socials[0]).toEqual({
      id: socialId,
      createdAt: expect.any(Date),
      type: SocialType.facebook,
      accessToken: 'access-token',
      socialData: null,
    });
  });

  it('should save and return socialDate', async () => {
    // given
    const group = await prisma.group.create({
      data: {
        ownerId: new ObjectID().toHexString(),
      },
    });
    const socialId = new ObjectID().toHexString();
    const event = {
      arguments: {
        groupId: group.id,
        social: {
          id: socialId,
          type: SocialType.facebook,
          accessToken: 'access-token',
          socialData: {
            pageId: 'page-id',
            pageName: 'page-name',
            pageToken: 'page-access-token',
          },
        },
      },
    };

    // when
    const result = await saveSocial(event, context, callback, prisma);

    // then
    const updatedGroup = await prisma.group.findUnique({
      where: {
        id: group.id,
      },
    });

    expect(result).toEqual({
      id: socialId,
      type: SocialType.facebook,
      accessToken: 'access-token',
      socialData: {
        pageId: 'page-id',
        pageName: 'page-name',
        pageToken: 'page-access-token',
      },
    });

    expect(updatedGroup?.socials[0]).toEqual({
      id: socialId,
      createdAt: expect.any(Date),
      type: SocialType.facebook,
      accessToken: 'access-token',
      socialData: {
        pageId: 'page-id',
        pageName: 'page-name',
        pageToken: 'page-access-token',
        igUserId: null,
        fbUserId: null,
      },
    });
  });

  it('should overwrite social of the same type', async () => {
    // given
    const group = await prisma.group.create({
      data: {
        ownerId: new ObjectID().toHexString(),
        socials: [
          {
            id: new ObjectID().toHexString(),
            type: SocialType.facebook,
            accessToken: 'old-access-token',
          },
        ],
      },
    });
    const socialId = new ObjectID().toHexString();
    const event = {
      arguments: {
        groupId: group.id,
        social: {
          id: socialId,
          type: SocialType.facebook,
          accessToken: 'new-access-token',
          socialData: {
            pageId: 'page-id',
            pageToken: 'page-access-token',
          },
        },
      },
    };

    // when
    await saveSocial(event, context, callback, prisma);

    // then
    const updatedGroup = await prisma.group.findUnique({
      where: {
        id: group.id,
      },
    });

    expect(updatedGroup?.socials.length).toEqual(1);

    expect(updatedGroup?.socials[0]).toEqual(
      expect.objectContaining({
        id: socialId,
        accessToken: 'new-access-token',
        socialData: expect.objectContaining({
          pageId: 'page-id',
          pageToken: 'page-access-token',
        }),
      })
    );
  });

  it('should push new social of the different type', async () => {
    // given
    const group = await prisma.group.create({
      data: {
        ownerId: new ObjectID().toHexString(),
        socials: [
          {
            id: new ObjectID().toHexString(),
            type: SocialType.facebook,
            accessToken: 'fb-access-token',
          },
        ],
      },
    });
    const socialId = new ObjectID().toHexString();
    const event = {
      arguments: {
        groupId: group.id,
        social: {
          id: socialId,
          type: SocialType.instagram,
          accessToken: 'ig-access-token',
          socialData: {
            pageId: 'page-id',
            pageToken: 'page-access-token',
          },
        },
      },
    };

    // when
    await saveSocial(event, context, callback, prisma);

    // then
    const updatedGroup = await prisma.group.findUnique({
      where: {
        id: group.id,
      },
    });

    expect(updatedGroup?.socials.length).toEqual(2);

    expect(updatedGroup?.socials).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: socialId,
          accessToken: 'ig-access-token',
          type: SocialType.instagram,
        }),
        expect.objectContaining({
          type: SocialType.facebook,
        }),
      ])
    );
  });

  it('should throw an error, if group does not exists', async () => {
    // given
    const socialId = new ObjectID().toHexString();
    const event = {
      arguments: {
        groupId: new ObjectID().toHexString(),
        social: {
          id: socialId,
          type: SocialType.instagram,
          accessToken: 'ig-access-token',
          socialData: {
            pageId: 'page-id',
            pageToken: 'page-access-token',
          },
        },
      },
    };

    // when
    await saveSocial(event, context, callback, prisma);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Group not found!'),
      }),
      expect.anything()
    );
  });

  it('should throw an error, if social is missing fields', async () => {
    // given
    const event = {
      arguments: {
        groupId: new ObjectID().toHexString(),
        social: {
          type: SocialType.instagram,
          accessToken: 'ig-access-token',
          socialData: {
            pageId: 'page-id',
            pageToken: 'page-access-token',
          },
        },
      },
    };

    // when
    await saveSocial(event as SaveSocialEvent, context, callback, prisma);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.any(ZodError),
      expect.anything()
    );
  });

  it('should throw an error, if groupId is missing fields', async () => {
    // given
    const event = {
      arguments: {
        social: {
          id: new ObjectID().toHexString(),
          type: SocialType.instagram,
          accessToken: 'ig-access-token',
          socialData: {
            pageId: 'page-id',
            pageToken: 'page-access-token',
          },
        },
      },
    };

    // when
    await saveSocial(event as SaveSocialEvent, context, callback, prisma);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Missing groupId!'),
      }),
      expect.anything()
    );
  });
});
