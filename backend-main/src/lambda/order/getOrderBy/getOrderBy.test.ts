import { Context } from 'aws-lambda';
import { getClient, PrismaClient, OrderConversion } from '@utils/prisma';
import { handler as getOrderBy } from './';
import ObjectID from 'bson-objectid';

describe('getOrderBy', () => {
  const callback = jest.fn();
  const context = {} as Context;
  let prisma: PrismaClient;

  beforeAll(async () => {
    prisma = await getClient();
  });

  afterAll(async () => {
    await prisma.$disconnect();
    jest.clearAllMocks();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns order by store id', async () => {
    // given
    const storeId = new ObjectID().toHexString();

    await prisma.order.create({
      data: {
        posType: 'square',
        remoteId: `remote-id-${Math.random()}`,
        createTime: new Date(),
        price: '4900',
        currency: 'USD',
        conversion: OrderConversion.anonymous,
        storeId: new ObjectID().toHexString(),
      },
    });

    const order = await prisma.order.create({
      data: {
        posType: 'square',
        remoteId: `remote-id-${Math.random()}`,
        createTime: new Date(),
        price: '14900',
        currency: 'USD',
        conversion: OrderConversion.anonymous,
        storeId,
      },
    });

    // when
    const result = await getOrderBy(
      { arguments: { storeId } },
      context,
      callback,
      prisma
    );

    // then
    expect(result).toEqual(
      expect.objectContaining({
        id: order?.id,
      })
    );
  });

  it('returns order by remote id', async () => {
    // given
    const remoteId = `remote-id-${Math.random()}`;

    await prisma.order.create({
      data: {
        posType: 'square',
        remoteId: `remote-id-${Math.random()}`,
        createTime: new Date(),
        price: '4900',
        currency: 'USD',
        conversion: OrderConversion.anonymous,
        storeId: new ObjectID().toHexString(),
      },
    });

    const order = await prisma.order.create({
      data: {
        posType: 'square',
        remoteId,
        createTime: new Date(),
        price: '14900',
        currency: 'USD',
        conversion: OrderConversion.anonymous,
        storeId: new ObjectID().toHexString(),
      },
    });

    // when
    const result = await getOrderBy(
      { arguments: { remoteId } },
      context,
      callback,
      prisma
    );

    // then
    expect(result).toEqual(
      expect.objectContaining({
        id: order?.id,
      })
    );
  });

  it('returns order by store and remote ids', async () => {
    // given
    const storeId = new ObjectID().toHexString();
    const remoteId = `remote-id-${Math.random()}`;

    await prisma.order.create({
      data: {
        posType: 'square',
        remoteId: `remote-id-${Math.random()}`,
        createTime: new Date(),
        price: '4900',
        currency: 'USD',
        conversion: OrderConversion.anonymous,
        storeId,
      },
    });

    await prisma.order.create({
      data: {
        posType: 'square',
        remoteId,
        createTime: new Date(),
        price: '14900',
        currency: 'USD',
        conversion: OrderConversion.anonymous,
        storeId: new ObjectID().toHexString(),
      },
    });

    const order = await prisma.order.create({
      data: {
        posType: 'square',
        remoteId,
        createTime: new Date(),
        price: '14900',
        currency: 'USD',
        conversion: OrderConversion.anonymous,
        storeId,
      },
    });

    // when
    const result = await getOrderBy(
      { arguments: { remoteId, storeId } },
      context,
      callback,
      prisma
    );

    // then
    expect(result).toEqual(
      expect.objectContaining({
        id: order?.id,
      })
    );
  });

  it('returns null if order not found', async () => {
    // given
    await prisma.order.create({
      data: {
        posType: 'square',
        remoteId: `remote-id-${Math.random()}`,
        createTime: new Date(),
        price: '4900',
        currency: 'USD',
        conversion: OrderConversion.anonymous,
        storeId: new ObjectID().toHexString(),
      },
    });

    // when
    const result = await getOrderBy(
      { arguments: { remoteId: 'some-remote-id' } },
      context,
      callback,
      prisma
    );

    // then
    expect(result).toEqual(null);
  });

  it('throws error if order not found', async () => {
    //given
    // when
    await getOrderBy({ arguments: {} }, context, callback, prisma);

    // then
    expect(callback).toHaveBeenCalledWith(expect.anything(), null);
  });
});
