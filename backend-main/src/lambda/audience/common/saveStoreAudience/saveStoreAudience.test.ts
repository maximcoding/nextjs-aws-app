import { Context } from 'aws-lambda';
import ObjectID from 'bson-objectid';
import { ZodError } from 'zod';
import {
  AudienceIntegrationType,
  PrismaClient,
  getClient,
} from '@utils/prisma';
import { handler as saveStoreAudience, SaveStoreAudienceEvent } from '.';

describe('saveStoreAudience', () => {
  let prisma: PrismaClient;

  const context = {} as Context;

  const callback = jest.fn();

  beforeAll(async () => {
    prisma = await getClient();
  });

  afterEach(() => jest.resetAllMocks());

  afterAll(() => prisma.$disconnect());

  const createStore = async () => {
    return prisma.store.create({
      data: {
        currency: 'USD',
        groupId: new ObjectID().toHexString(),
      },
    });
  };

  it('should return created audience', async () => {
    // given
    const store = await createStore();
    const event = {
      arguments: {
        audience: {
          name: 'Audience for PizzaPlace',
          integrations: [
            { type: AudienceIntegrationType.facebook, remoteId: 'remote-id' },
          ],
        },
        storeId: store.id,
      },
    };

    // when
    const result = await saveStoreAudience(event, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.objectContaining({
        name: 'Audience for PizzaPlace',
      })
    );
  });

  it('should throw a validation error, when audience is missing', async () => {
    // given
    const event = {
      arguments: {
        storeId: 'whatever',
      },
    };

    // when
    await saveStoreAudience(
      event as SaveStoreAudienceEvent,
      context,
      callback,
      prisma
    );

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.any(ZodError),
      expect.anything()
    );
  });

  it('should throw an error, when store id is missing', async () => {
    // given
    const event = {
      arguments: {
        audience: {
          name: 'Audience for PizzaPlace',
          integrations: [
            { type: AudienceIntegrationType.facebook, remoteId: 'remote-id' },
          ],
        },
      },
    };

    // when
    await saveStoreAudience(
      event as SaveStoreAudienceEvent,
      context,
      callback,
      prisma
    );

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining(
          'Store audience is missing a store id'
        ),
      }),
      expect.anything()
    );
  });
});
