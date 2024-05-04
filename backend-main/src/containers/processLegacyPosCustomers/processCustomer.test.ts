import ObjectID from 'bson-objectid';
import { ZodError } from 'zod';
import { PrismaClient, getClient, clearAll } from '@utils/prisma';
import { Address } from '@utils/consumer-helpers';
import { DocumentClient } from '@utils/dynamo-db-client';
import processCustomer from './processCustomer';

describe('processCustomer', () => {
  let prisma: PrismaClient;

  const documentClientMock = {
    put: jest
      .fn()
      .mockImplementation(
        (params: unknown, func: (err: unknown, data: unknown) => void) => {
          func(null, null);
        }
      ),
    update: jest.fn(),
    batchGet: jest.fn(),
    batchWrite: jest.fn(),
    get: jest.fn(),
    createSet: jest.fn(),
    delete: jest.fn(),
    query: jest.fn(),
    scan: jest.fn(),
    transactGet: jest.fn(),
    transactWrite: jest.fn(),
  } satisfies DocumentClient;

  const storeId = new ObjectID().toHexString();
  const address: Address = {
    addressLine: 'test-address-line',
    country: 'test-country',
    city: 'test-city',
    state: 'test-state',
  };
  const posType = 'testpos';
  const consumerTableName = 'testtablename';

  beforeAll(async () => {
    prisma = await getClient();
  });

  beforeEach(async () => {
    jest.clearAllMocks();
    await clearAll(prisma);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('throws Error when customer is in invalid format', async () => {
    // given
    const customer = {
      some: 'invalid',
    };

    // when
    const promise = processCustomer({
      customer,
      storeId,
      storeCurrency: 'USD',
      posType,
      address,
      tx: prisma,
      consumerTableName,
      documentClient: documentClientMock,
    });

    // then
    await expect(promise).rejects.toEqual(expect.any(ZodError));
  });

  it('creates unspecified consumer', async () => {
    // given
    const customer = {
      customerFirstName: 'test-name',
    };

    // when
    await processCustomer({
      customer,
      storeId,
      storeCurrency: 'USD',
      posType,
      address,
      tx: prisma,
      consumerTableName,
      documentClient: documentClientMock,
    });

    // then
    const consumer = await prisma.consumer.findFirst({
      where: {
        firstName: customer.customerFirstName,
      },
    });

    expect(consumer?.unspecified).toBeTruthy();
  });

  it('creates consumer', async () => {
    // given
    const customer = {
      customerEmail: 'test-email',
    };

    // when
    await processCustomer({
      customer,
      storeId,
      storeCurrency: 'USD',
      posType,
      address,
      tx: prisma,
      consumerTableName,
      documentClient: documentClientMock,
    });

    // then
    const consumer = await prisma.consumer.findFirst({
      where: {
        email: customer.customerEmail,
      },
    });

    expect(consumer?.unspecified).toBeFalsy();
  });

  it('creates consumer in DynamoDB', async () => {
    // given
    const customer = {
      customerEmail: 'test-email',
    };

    // when
    await processCustomer({
      customer,
      storeId,
      storeCurrency: 'USD',
      posType,
      address,
      tx: prisma,
      consumerTableName,
      documentClient: documentClientMock,
    });

    // then
    const consumer = await prisma.consumer.findFirst({
      where: {
        email: customer.customerEmail,
      },
    });

    expect(documentClientMock.put).toHaveBeenCalledWith(
      {
        TableName: consumerTableName,
        Item: expect.objectContaining({
          consumerId: consumer?.id,
          type: posType,
          data: customer,
        }),
      },
      expect.anything()
    );
  });

  it('creates dummy order to link customer with store', async () => {
    // given
    const customer = {
      customerEmail: 'test-email',
    };

    // when
    await processCustomer({
      customer,
      storeId,
      storeCurrency: 'USD',
      posType,
      address,
      tx: prisma,
      consumerTableName,
      documentClient: documentClientMock,
    });

    // then
    const consumer = await prisma.consumer.findFirst({
      where: {
        email: customer.customerEmail,
      },
    });

    const dummyOrder = await prisma.order.findFirst({
      where: {
        remoteId: 'dummy-order',
        consumerId: consumer?.id,
      },
    });

    expect(dummyOrder).toEqual(
      expect.objectContaining({
        storeId,
      })
    );
  });
});
