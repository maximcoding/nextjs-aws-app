import { PrismaClient, getClient } from '@utils/prisma';
import { Context } from 'aws-lambda';
import { handler as createGroup } from './';

const cognitoId = `cognito-id-${Math.random()}`;

const defaultEvent = {
  input: {
    shortLivedAccessToken: 'token',
    appScopedUserId: 'user-id',
    userCognitoId: cognitoId,
  },
};

const context = {} as Context;

const callback = () => null;

describe('createGroup lambda', () => {
  let prisma: PrismaClient;

  beforeAll(async () => {
    prisma = await getClient();

    await prisma.user.create({
      data: {
        email: 'email@email.com',
        cognitoId: defaultEvent.input.userCognitoId,
      },
    });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should return a group DTO', async () => {
    //given
    const event = { ...defaultEvent };

    //when
    const result = await createGroup(event, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.objectContaining({
        id: expect.anything(),
      })
    );
  });

  it('should create a group in database', async () => {
    //given
    const event = { ...defaultEvent };

    //when
    const createdGroup = await createGroup(event, context, callback, prisma);

    // then
    const foundGroup = await prisma.group.findUnique({
      where: {
        id: createdGroup?.id,
      },
    });

    expect(foundGroup).not.toBeFalsy();
  });

  it('should assign user with given cognitoId to a group in database', async () => {
    //given
    const event = { ...defaultEvent };

    //when
    const group = await createGroup(event, context, callback, prisma);

    // then
    const createdGroup = await prisma.group.findUnique({
      where: {
        id: group?.id,
      },
      include: {
        owner: true,
      },
    });

    expect(createdGroup?.owner.cognitoId).toEqual(event.input.userCognitoId);
  });
});
