import { Context } from 'aws-lambda';
import {
  PrismaClient,
  SocialType,
  Group as DBGroup,
  getClient,
} from '@utils/prisma';
import ObjectID from 'bson-objectid';
import { Social } from '../../validators';

import { handler as getSocial } from './';

let prisma: PrismaClient;

describe('getSocial', () => {
  const context = {} as Context;
  const callback = jest.fn();

  let group: DBGroup;
  let social: Social;

  beforeAll(async () => {
    prisma = await getClient();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  beforeEach(() => jest.clearAllMocks());
  afterAll(() => jest.clearAllMocks());

  beforeEach(async () => {
    social = {
      id: new ObjectID().toHexString(),
      type: SocialType.facebook,
      accessToken: 'social-access-token',
    };

    group = await prisma.group.create({
      data: {
        ownerId: new ObjectID().toHexString(),
        socials: {
          set: [social],
        },
      },
    });
  });

  it('returns requested social', async () => {
    // given
    const event = {
      arguments: {
        groupId: group.id,
        socialId: social.id,
      },
    };

    // when
    const result = await getSocial(event, context, callback, prisma);

    // then
    expect(result).toEqual({
      id: social.id,
      type: SocialType.facebook,
      accessToken: 'social-access-token',
      socialData: null,
      createdAt: expect.any(Date),
    });
  });

  it('throws error when group not found', async () => {
    // given
    const event = {
      arguments: {
        groupId: new ObjectID().toHexString(),
        socialId: social.id,
      },
    };

    // when
    await getSocial(event, context, callback, prisma);

    // then
    expect(callback).toHaveBeenCalledWith(expect.any(Error), expect.anything());
  });

  it('throws error when social not found', async () => {
    // given
    const event = {
      arguments: {
        groupId: group.id,
        socialId: new ObjectID().toHexString(),
      },
    };

    // when
    await getSocial(event, context, callback, prisma);

    // then
    expect(callback).toHaveBeenCalledWith(expect.any(Error), expect.anything());
  });
});
