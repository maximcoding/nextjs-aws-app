import { clear, clearAll, PrismaClient, getClient } from '@utils/prisma';
import createUnspecifiedConsumer from './createUnspecifiedConsumer';

describe('createUnspecifiedConsumer', () => {
  let prisma: PrismaClient;

  beforeAll(async () => {
    prisma = await getClient();

    await clearAll(prisma);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  afterEach(async () => {
    await clear('Consumer', prisma);
  });

  it('returns when required data is missing', async () => {
    // given
    const data = {
      posType: 'unknown',
      posData: {
        some: 'data',
        from: ['p', 'o', 's'],
      },
    };
    const address = {};

    // when
    const result = await createUnspecifiedConsumer(data, address, prisma);

    // then
    expect(result).toEqual(null);
  });

  it.each([
    {
      existingConsumer: { email: 'test-email', unspecified: false },
      data: {
        firstName: 'firstName1',
        posType: 'unknown',
        posData: {
          some: 'data',
          from: ['p', 'o', 's'],
        },
      },
      address: {
        city: 'Gliwice',
      },
    },
    {
      existingConsumer: {
        firstName: 'firstName2',
        unspecified: true,
      },
      data: {
        firstName: 'firstName2',
        lastName: 'lastName2',
        posType: 'unknown',
        posData: {
          some: 'data',
          from: ['p', 'o', 's'],
        },
      },
      address: {
        city: 'Gliwice',
      },
    },
    {
      existingConsumer: {
        firstName: 'firstName3',
        lastName: 'lastName3',
        unspecified: true,
      },
      data: {
        firstName: 'firstName3',
        posType: 'unknown',
        posData: {
          some: 'data',
          from: ['p', 'o', 's'],
        },
      },
      address: {
        city: 'Gliwice',
      },
    },
    {
      existingConsumer: {
        firstName: 'firstName4',
        lastName: 'lastName4',
        unspecified: true,
      },
      data: {
        lastName: 'lastName4',
        posType: 'unknown',
        posData: {
          some: 'data',
          from: ['p', 'o', 's'],
        },
      },
      address: {
        city: 'Gliwice',
      },
    },
  ])('creates a consumer', async (testCase) => {
    // given
    const existingConsumer = await prisma.consumer.create({
      data: testCase.existingConsumer,
    });

    // when
    const result = await createUnspecifiedConsumer(
      testCase.data,
      testCase.address,
      prisma
    );

    // then
    expect(result).not.toBeNull();
    expect(result?.id).not.toEqual(existingConsumer.id);
  });

  it.each([
    {
      existingConsumer: { firstName: 'FirstName-001', unspecified: true },
      data: {
        firstName: 'FirstName-001',
        posType: 'unknown',
        posData: {
          some: 'data',
          from: ['p', 'o', 's'],
        },
      },
      address: {
        city: 'Gliwice',
      },
    },
    {
      existingConsumer: { lastName: 'LastName-002', unspecified: true },
      data: {
        lastName: 'LastName-002',
        posType: 'unknown',
        posData: {
          some: 'data',
          from: ['p', 'o', 's'],
        },
      },
      address: {
        city: 'Gliwice',
      },
    },
    {
      existingConsumer: {
        firstName: 'FirstName-003',
        lastName: 'LastName-003',
        unspecified: true,
      },
      data: {
        firstName: 'FirstName-003',
        lastName: 'LastName-003',
        posType: 'unknown',
        posData: {
          some: 'data',
          from: ['p', 'o', 's'],
        },
      },
      address: {
        city: 'Gliwice',
      },
    },
  ])('returns existing consumer', async (testCase) => {
    // given
    const existingConsumer = await prisma.consumer.create({
      data: testCase.existingConsumer,
    });

    // when
    const result = await createUnspecifiedConsumer(
      testCase.data,
      testCase.address,
      prisma
    );

    // then
    expect(result).not.toBeNull();
    expect(result?.id).toEqual(existingConsumer.id);
  });

  it('returns unique existing consumer', async () => {
    // given
    const firstName = `Name-${Math.random()}`;
    await prisma.consumer.create({
      data: {
        firstName,
        lastName: `LastName-${Math.random()}`,
        unspecified: true,
      },
    });

    const existingConsumer = await prisma.consumer.create({
      data: {
        firstName,
        unspecified: true,
      },
    });

    const data = {
      firstName,
      posType: 'unknown',
      posData: {
        some: 'data',
        from: ['p', 'o', 's'],
      },
    };

    // when
    const result = await createUnspecifiedConsumer(data, {}, prisma);

    // then
    expect(result).not.toBeNull();
    expect(result?.id).toEqual(existingConsumer.id);
  });
});
