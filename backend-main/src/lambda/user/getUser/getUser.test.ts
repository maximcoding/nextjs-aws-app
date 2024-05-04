import { Context } from 'aws-lambda';
import ObjectID from 'bson-objectid';
import { User, PrismaClient, getClient, clearAll } from '@utils/prisma';
import { handler as getUser } from './';

const cognitoId = `cognito-id-${Math.random()}`;

describe('Get User', () => {
  const getEvent = async (cognitoId?: string) => ({
    identity: {
      sub: cognitoId,
    },
  });

  const callback = jest.fn();

  const context = {} as Context;

  let user: User;

  let prisma: PrismaClient;

  beforeAll(async () => {
    prisma = await getClient();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    callback.mockReset();
    await clearAll(prisma);

    user = await prisma.user.create({
      data: {
        email: 'email@email.com',
        cognitoId,
      },
    });
  });

  it('should return user based on cognitoId', async () => {
    // given
    const event = await getEvent(user.cognitoId);

    // when
    const result = await getUser(event, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.objectContaining({
        email: user.email,
        cognitoId: user.cognitoId,
      })
    );
  });

  it('should throw error, if user has not been found', async () => {
    // given
    const event = await getEvent('non-existing-cognito-id');

    // when
    await getUser(event, context, callback, prisma);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Failed to get user'),
      }),
      null
    );
  });

  it('should throw error, if event was missing cognito id', async () => {
    // given
    const event = await getEvent();

    // when
    await getUser(event, context, callback, prisma);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Missing parameter'),
      }),
      null
    );
  });

  it('should return only groups marked as not deleted when those exists', async () => {
    // given
    const cognitoId = 'user-with-2-groups';
    const event = await getEvent(cognitoId);
    await prisma.user.create({
      data: {
        cognitoId: cognitoId,
        email: 'email@email.com',
        groups: {
          create: [
            {
              deleted: true,
            },
            { deleted: false },
          ],
        },
      },
    });

    // when
    const result = await getUser(event, context, callback, prisma);

    // then
    expect(result).not.toBeNull();
    expect(result?.groups).toEqual(
      expect.arrayContaining([expect.objectContaining({ deleted: false })])
    );
  });

  it('returns user with all groups and stores', async () => {
    // given
    const group1 = await prisma.group.create({
      data: {
        ownerId: user.id,
      },
    });

    const group2 = await prisma.group.create({
      data: {
        ownerId: user.id,
      },
    });

    await prisma.group.create({
      data: {
        ownerId: user.id,
        deleted: true,
      },
    });

    const otherGroup = await prisma.group.create({
      data: {
        ownerId: new ObjectID().toHexString(),
      },
    });

    await prisma.store.createMany({
      data: [
        {
          currency: 'USD',
          groupId: group1.id,
        },
        {
          currency: 'USD',
          groupId: group1.id,
        },
        {
          currency: 'USD',
          groupId: group2.id,
        },
        {
          currency: 'USD',
          groupId: group2.id,
          deleted: true,
        },
        {
          currency: 'USD',
          groupId: otherGroup.id,
        },
      ],
    });

    const event = await getEvent(user.cognitoId);

    // when
    const result = await getUser(event, context, callback, prisma);

    // then
    expect(result).not.toBeNull();
    expect(result?.groups).toHaveLength(2);
    expect(result?.groups[0]?.stores).toHaveLength(2);
    expect(result?.groups[1]?.stores).toHaveLength(1);
  });
});
