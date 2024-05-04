import { Context } from 'aws-lambda';
import { getClient, PrismaClient, User as DBUser, clear } from '@utils/prisma';
import { CreateCsrpCode } from '../validators';
import { ZodError } from 'zod';
import { handler as createCsrpCode } from './';

describe('createCsrpCode', () => {
  const context = {} as Context;
  const callback = jest.fn();
  let prisma: PrismaClient;
  let cognitoId: string;
  let user: DBUser;

  beforeAll(async () => {
    prisma = await getClient();
  });

  beforeEach(async () => {
    cognitoId = `cognito-id-${Math.random()}`;

    user = await prisma.user.create({
      data: {
        email: 'some-test-email',
        cognitoId,
      },
    });
  });

  afterEach(async () => {
    jest.clearAllMocks();

    await clear('User', prisma);
    await clear('CsrpCode', prisma);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('creates and returns CSRP code', async () => {
    // given
    const groupId = 'some-group-id';
    const storeId = 'some-store-id';
    const event = {
      arguments: {
        groupId,
        storeId,
      },
      identity: {
        claims: {
          sub: cognitoId,
        },
      },
    };

    // when
    const result = await createCsrpCode(event, context, callback, prisma);

    // then
    expect(result).toEqual({
      code: expect.any(String),
    });

    const csrpCode = await prisma.csrpCode.findUnique({
      where: {
        id: result?.code,
      },
    });

    expect(csrpCode).toEqual(
      expect.objectContaining({
        userId: user.id,
        payload: expect.objectContaining({
          groupId,
          storeId,
        }),
      })
    );
  });

  it('throws an error if user not found', async () => {
    // given
    const event = {
      arguments: {
        groupId: 'some-group-id',
      },
      identity: {
        claims: {
          sub: 'not-existing-cognito-id',
        },
      },
    };

    // when
    await createCsrpCode(event, context, callback, prisma);

    // then
    expect(callback).toHaveBeenCalledWith(expect.any(Error), expect.anything());
  });

  it('throws validation error', async () => {
    // given
    const event = {
      arguments: {} as CreateCsrpCode,
      identity: {
        claims: {
          sub: cognitoId,
        },
      },
    };

    // when
    await createCsrpCode(event, context, callback, prisma);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.any(ZodError),
      expect.anything()
    );
  });
});
