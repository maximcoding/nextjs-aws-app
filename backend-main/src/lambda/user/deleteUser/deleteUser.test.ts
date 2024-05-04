import { User, PrismaClient, UserStatus, getClient } from '@utils/prisma';
import { Context } from 'aws-lambda';
import { AppSyncEvent, handler as deleteUser } from './';

let testUser: User;
const cognitoId = `test-user-${Math.random()}`;
describe('deleteUser', () => {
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

  it('should return true after deleting the user', async () => {
    // when
    const response = await deleteUser(
      {
        identity: {
          sub: cognitoId,
        },
      },
      callback,
      context,
      prisma
    );

    // then
    expect(response).toEqual({ deleted: true });
  });

  // TODO: Remove when implementing real deletion
  it('should change user status to deleted', async () => {
    // when
    await deleteUser(
      {
        identity: {
          sub: cognitoId,
        },
      },
      callback,
      context,
      prisma
    );

    const removedUser = await prisma.user.findFirst({
      where: {
        id: testUser.id,
      },
    });

    // then
    expect(removedUser).toHaveProperty('status', UserStatus.deleted);
  });

  it('should throw error if no cognito id was provided', async () => {
    // when
    await deleteUser({} as AppSyncEvent, callback, context, prisma);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Missing cognito id'),
      }),
      expect.anything()
    );
  });
});
