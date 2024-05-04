import { Context } from 'aws-lambda';
import { getClient, PrismaClient, clear, User as DBUser } from '@utils/prisma';
import { handler as validateCsrpCode } from './';
import { ValidateCsrpCode } from '../validators';
import { ZodError } from 'zod';
import ObjectID from 'bson-objectid';

describe('validateCsrpCode', () => {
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

  it('returns CSRP code data', async () => {
    // given
    const groupId = 'some-group-id';

    const code = await prisma.csrpCode.create({
      data: {
        userId: user.id,
        payload: {
          groupId,
        },
      },
    });

    const event = {
      arguments: {
        csrpCode: code.id,
      },
    };

    // when
    const result = await validateCsrpCode(event, context, callback, prisma);

    // then
    expect(result).toEqual({
      groupId,
    });
  });

  it('removes validated code from DB', async () => {
    // given
    const groupId = 'some-group-id';

    const unusedCode = await prisma.csrpCode.create({
      data: {
        userId: user.id,
        payload: {
          groupId,
        },
      },
    });

    const code = await prisma.csrpCode.create({
      data: {
        userId: user.id,
        payload: {
          groupId,
        },
      },
    });

    const event = {
      arguments: {
        csrpCode: code.id,
      },
    };

    // when
    await validateCsrpCode(event, context, callback, prisma);

    // then
    const existingCodes = await prisma.csrpCode.findMany();

    expect(existingCodes.length).toEqual(1);
    expect(
      existingCodes.find((dbCode) => dbCode.id === unusedCode.id)
    ).toBeTruthy();
  });

  it('throws if CSRP code not found', async () => {
    // given
    const event = {
      arguments: {
        csrpCode: new ObjectID().toHexString(),
      },
    };

    // when
    await validateCsrpCode(event, context, callback, prisma);

    // then
    expect(callback).toHaveBeenCalledWith(expect.any(Error), expect.anything());
  });

  it('throws if CSRP code data does not contain group id', async () => {
    // given
    const code = await prisma.csrpCode.create({
      data: {
        userId: user.id,
        payload: {
          someProperty: 'some-property',
        },
      },
    });

    const event = {
      arguments: {
        csrpCode: code.id,
      },
    };

    // when
    await validateCsrpCode(event, context, callback, prisma);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.any(ZodError),
      expect.anything()
    );
  });

  it('throws validation error', async () => {
    // given
    const event = {
      arguments: {} as ValidateCsrpCode,
    };

    // when
    await validateCsrpCode(event, context, callback, prisma);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.any(ZodError),
      expect.anything()
    );
  });
});
