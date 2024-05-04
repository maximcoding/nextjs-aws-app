import { User, PrismaClient, getClient } from '@utils/prisma';
import { Context } from 'aws-lambda';
import { AppSyncEvent, handler as updateUser } from './';

let testUser: User;
const cognitoId = `test-user-${Math.random()}`;
describe('updateUser', () => {
  let prisma: PrismaClient;

  beforeAll(async () => {
    prisma = await getClient();
    testUser = await prisma.user.create({
      data: {
        email: 'email@email.com',
        cognitoId,
      },
    });
  });

  const callback = jest.fn();

  const context = {} as Context;

  afterEach(() => {
    callback.mockReset();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should return updated users terms accepted', async () => {
    // given
    const userUpdate = {
      termsAccepted: true,
    };

    // when
    const response = await updateUser(
      {
        arguments: {
          updateUser: userUpdate,
        },
        identity: {
          sub: cognitoId,
        },
      },
      callback,
      context,
      prisma
    );

    // then
    expect(response).toEqual(
      expect.objectContaining({
        termsAccepted: true,
        id: testUser.id,
      })
    );
  });

  it('should use updateUser event property', async () => {
    // given
    const userUpdate = {
      termsAccepted: true,
    };

    // when
    const response = await updateUser(
      {
        updateUser: {
          Payload: userUpdate,
        },
        identity: {
          sub: cognitoId,
        },
      },
      callback,
      context,
      prisma
    );

    // then
    expect(response).toEqual(
      expect.objectContaining({
        termsAccepted: true,
        id: testUser.id,
      })
    );
  });

  it('should update stripeId', async () => {
    // given
    const userUpdate = {
      stripeId: 'stripe-id',
    };

    // when
    const response = await updateUser(
      {
        updateUser: {
          Payload: userUpdate,
        },
        identity: {
          sub: cognitoId,
        },
      },
      callback,
      context,
      prisma
    );

    // then
    expect(response).toEqual(
      expect.objectContaining({
        stripeId: 'stripe-id',
        id: testUser.id,
      })
    );
  });

  it('should throw error ifno cognito id was provided', async () => {
    // given
    const userUpdate = {
      termsAccepted: true,
    };

    // when
    await updateUser(
      {
        updateUser: {
          Payload: userUpdate,
        },
      } as AppSyncEvent,
      callback,
      context,
      prisma
    );

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Missing cognito id'),
      }),
      expect.anything()
    );
  });
});
