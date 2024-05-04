import { Context } from 'aws-lambda';
import { ZodError } from 'zod';
import ObjectID from 'bson-objectid';
import { clear, PrismaClient, clearAll, getClient } from '@utils/prisma';

import { CreateConsumerEvent, handler as createConsumer } from './';

let prisma: PrismaClient;

describe('createConsumer', () => {
  const callback = jest.fn();

  const context = {} as Context;

  beforeAll(async () => {
    prisma = await getClient();

    await clearAll(prisma);
  });

  afterEach(async () => {
    callback.mockReset();
    await clear('Consumer', prisma);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should create and return consumer', async () => {
    // given
    const phoneNumber1 = `phone-number-${ObjectID().toHexString()}`;
    const email1 = `email-${ObjectID().toHexString()}`;
    const event = {
      arguments: {
        consumer: {
          phoneNumber: phoneNumber1,
          email: email1,
          posType: 'unknown',
          posData: {
            some: 'data',
            from: ['p', 'o', 's'],
          },
        },
        address: {},
      },
    };

    // when
    const result = await createConsumer(event, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.objectContaining({
        phoneNumber: phoneNumber1,
        email: email1,
      })
    );
  });

  it('creates and returns unspecified consumer', async () => {
    // given
    const firstName = `Name-${Math.random()}`;
    const lastName = `LastName-${Math.random()}`;

    const event = {
      arguments: {
        consumer: {
          firstName,
          lastName,
          posType: 'unknown',
          posData: {
            some: 'data',
            from: ['p', 'o', 's'],
          },
        },
        address: {
          addressLine: 'street',
          city: 'city',
          state: 'state',
          postalCode: 'postalCode',
          country: 'country',
          timeZone: 'GMT+1',
        },
      },
    };

    // when
    const result = await createConsumer(event, context, callback, prisma);

    // then
    expect(result).toEqual({
      id: expect.any(String),
      firstName,
      lastName,
      email: null,
      phoneNumber: null,
      unspecified: true,
      pastValues: [],
      importData: [],
      lastPurchaseAddress: {
        addressLine: 'street',
        city: 'city',
        state: 'state',
        postalCode: 'postalCode',
        country: 'country',
        timeZone: 'GMT+1',
      },
    });
  });

  it('returns already existing unspecified consumer', async () => {
    // given
    const firstName = `Name-${Math.random()}`;
    const lastName = `LastName-${Math.random()}`;

    const existingConsumer = await prisma.consumer.create({
      data: {
        firstName,
        lastName,
        unspecified: true,
      },
    });

    const event = {
      arguments: {
        consumer: {
          firstName,
          lastName,
          posType: 'unknown',
          posData: {
            some: 'data',
            from: ['p', 'o', 's'],
          },
        },
        address: {},
      },
    };

    // when
    const result = await createConsumer(event, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.objectContaining({
        id: existingConsumer.id,
        firstName,
        lastName,
        email: null,
        phoneNumber: null,
        unspecified: true,
        pastValues: [],
      })
    );
  });

  it('should update an address of already unspecified consumer', async () => {
    // given
    const firstName = `Name-${Math.random()}`;
    const lastName = `LastName-${Math.random()}`;

    const existingConsumer = await prisma.consumer.create({
      data: {
        firstName,
        lastName,
        unspecified: true,
        lastPurchaseAddress: {
          city: 'Tel Aviv-Yafo',
          addressLine: 'Shlomo Ibn Gabirol St 95',
          country: 'IL',
        },
      },
    });

    const event = {
      arguments: {
        consumer: {
          firstName,
          lastName,
          posType: 'unknown',
          posData: {
            some: 'data',
            from: ['p', 'o', 's'],
          },
        },
        address: {
          city: 'Gliwice',
          addressLine: 'Zwycięstwa 30',
          country: 'PL',
        },
      },
    };

    // when
    const result = await createConsumer(event, context, callback, prisma);

    // then
    expect(result).toEqual({
      id: existingConsumer.id,
      firstName,
      lastName,
      email: null,
      phoneNumber: null,
      importData: [],
      unspecified: true,
      pastValues: [
        {
          firstName: null,
          lastName: null,
          email: null,
          phoneNumber: null,
          lastPurchaseAddress: {
            city: 'Tel Aviv-Yafo',
            addressLine: 'Shlomo Ibn Gabirol St 95',
            country: 'IL',
            postalCode: null,
            state: null,
            timeZone: null,
          },
        },
      ],
      lastPurchaseAddress: {
        city: 'Gliwice',
        addressLine: 'Zwycięstwa 30',
        country: 'PL',
        postalCode: null,
        state: null,
        timeZone: null,
      },
    });
  });

  it('should not update an address of already unspecified consumer, if it is the same', async () => {
    // given
    const firstName = `Name-${Math.random()}`;
    const lastName = `LastName-${Math.random()}`;

    const existingConsumer = await prisma.consumer.create({
      data: {
        firstName,
        lastName,
        unspecified: true,
        lastPurchaseAddress: {
          city: 'Tel Aviv-Yafo',
          addressLine: 'Shlomo Ibn Gabirol St 95',
          country: 'IL',
        },
      },
    });

    const event = {
      arguments: {
        consumer: {
          firstName,
          lastName,
          posType: 'unknown',
          posData: {
            some: 'data',
            from: ['p', 'o', 's'],
          },
        },
        address: {
          city: 'Tel Aviv-Yafo',
          addressLine: 'Shlomo Ibn Gabirol St 95',
          country: 'IL',
        },
      },
    };

    // when
    const result = await createConsumer(event, context, callback, prisma);

    // then
    expect(result).toEqual({
      id: existingConsumer.id,
      firstName,
      lastName,
      email: null,
      phoneNumber: null,
      unspecified: true,
      pastValues: [],
      importData: [],
      lastPurchaseAddress: {
        city: 'Tel Aviv-Yafo',
        addressLine: 'Shlomo Ibn Gabirol St 95',
        country: 'IL',
        postalCode: null,
        state: null,
        timeZone: null,
      },
    });
  });

  it('should not create a consumer, if there is a consumer with given email or phone', async () => {
    // given
    const phoneNumber1 = `phone-${ObjectID().toHexString()}`;
    const consumer = await prisma.consumer.create({
      data: {
        phoneNumber: phoneNumber1,
        unspecified: false,
      },
    });
    const event = {
      arguments: {
        consumer: {
          phoneNumber: phoneNumber1,
          posType: 'unknown',
          posData: {
            some: 'data',
            from: ['p', 'o', 's'],
          },
        },
        address: {},
      },
    };

    // when
    const result = await createConsumer(event, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.objectContaining({
        id: consumer.id,
        phoneNumber: phoneNumber1,
      })
    );
  });

  it('should update a consumer data, if there is a consumer with given email or phone', async () => {
    // given
    const phoneNumber1 = `phone-${Math.random()}`;
    const email1 = `email-${Math.random()}`;
    const firstName = `Name-${Math.random()}`;
    const lastName = `LastName-${Math.random()}`;

    const createdCustomer = await prisma.consumer.create({
      data: {
        phoneNumber: phoneNumber1,
        unspecified: false,
      },
    });

    const event = {
      arguments: {
        consumer: {
          phoneNumber: phoneNumber1,
          email: email1,
          firstName,
          lastName,
          posType: 'unknown',
          posData: {
            some: 'data',
            from: ['p', 'o', 's'],
          },
        },
        address: {
          country: 'US',
          state: 'FL',
        },
      },
    };

    // when
    const result = await createConsumer(event, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.objectContaining({
        id: createdCustomer.id,
        phoneNumber: phoneNumber1,
        email: email1,
        firstName,
        lastName,
        pastValues: [],
        lastPurchaseAddress: {
          country: 'US',
          city: null,
          state: 'FL',
          addressLine: null,
          postalCode: null,
          timeZone: null,
        },
      })
    );
  });

  it('should replace an address of consumer, even if new values are not full, and add it to past values', async () => {
    // given
    const phoneNumber1 = `phone-${Math.random()}`;
    const email1 = `email-${Math.random()}`;
    const firstName = `Name-${Math.random()}`;
    const lastName = `LastName-${Math.random()}`;

    const createdCustomer = await prisma.consumer.create({
      data: {
        phoneNumber: phoneNumber1,
        unspecified: false,
        lastPurchaseAddress: {
          country: 'US',
          city: 'Orlando',
          state: 'FL',
          addressLine: 'Bucket Street 12',
          postalCode: '33100',
          timeZone: 'GMT-6',
        },
      },
    });

    const event = {
      arguments: {
        consumer: {
          phoneNumber: phoneNumber1,
          email: email1,
          firstName,
          lastName,
          posType: 'unknown',
          posData: {
            some: 'data',
            from: ['p', 'o', 's'],
          },
        },
        address: {
          country: 'US',
          state: 'FL',
        },
      },
    };

    // when
    const result = await createConsumer(event, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.objectContaining({
        id: createdCustomer.id,
        phoneNumber: phoneNumber1,
        email: email1,
        firstName,
        lastName,
        pastValues: [
          {
            phoneNumber: null,
            email: null,
            firstName: null,
            lastName: null,
            lastPurchaseAddress: {
              country: 'US',
              city: 'Orlando',
              state: 'FL',
              addressLine: 'Bucket Street 12',
              postalCode: '33100',
              timeZone: 'GMT-6',
            },
          },
        ],
        lastPurchaseAddress: {
          country: 'US',
          city: null,
          state: 'FL',
          addressLine: null,
          postalCode: null,
          timeZone: null,
        },
      })
    );
  });

  it('should update a consumer with the same phoneNumber over email', async () => {
    // given
    const phoneNumber1 = `phone-${Math.random()}`;
    const email1 = `email-${Math.random()}`;

    // same email consumer
    await prisma.consumer.create({
      data: {
        email: email1,
        unspecified: false,
      },
    });

    const samePhoneConsumer = await prisma.consumer.create({
      data: {
        phoneNumber: phoneNumber1,
        unspecified: false,
      },
    });

    const event = {
      arguments: {
        consumer: {
          phoneNumber: phoneNumber1,
          email: email1,
          posType: 'unknown',
          posData: {
            some: 'data',
            from: ['p', 'o', 's'],
          },
        },
        address: {},
      },
    };

    // when
    const result = await createConsumer(event, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.objectContaining({
        id: samePhoneConsumer.id,
        phoneNumber: phoneNumber1,
        email: email1,
      })
    );
  });

  it('should not unset already existing phone or email', async () => {
    // given
    const phoneNumber1 = `phone-${Math.random()}`;
    const email1 = `email-${Math.random()}`;
    const existingConsumer = await prisma.consumer.create({
      data: {
        phoneNumber: phoneNumber1,
        email: email1,
        unspecified: false,
      },
    });

    const event = {
      arguments: {
        consumer: {
          phoneNumber: phoneNumber1,
          posType: 'unknown',
          posData: {
            some: 'data',
            from: ['p', 'o', 's'],
          },
        },
        address: {},
      },
    };

    // when
    const result = await createConsumer(event, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.objectContaining({
        id: existingConsumer.id,
        phoneNumber: phoneNumber1,
        email: email1,
      })
    );
  });

  it('should not update consumer that was found by email/phone set to null', async () => {
    // given
    const phoneNumber1 = `phone-${Math.random()}`;
    const existingConsumer = await prisma.consumer.create({
      data: {
        phoneNumber: `another-phone-${Math.random()}`,
        email: null,
        unspecified: false,
      },
    });

    const event = {
      arguments: {
        consumer: {
          phoneNumber: phoneNumber1,
          email: undefined,
          posType: 'unknown',
          posData: {
            some: 'data',
            from: ['p', 'o', 's'],
          },
        },
        address: {},
      },
    };

    // when
    const result = await createConsumer(event, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.not.objectContaining({
        id: existingConsumer.id,
      })
    );
  });

  it('should update the consumer, if received consumer contains the same phone number but different email', async () => {
    // given
    const phoneNumber1 = `phone-${Math.random()}`;
    const email1 = `email-${Math.random()}`;
    const email2 = `email-${Math.random()}`;

    const existingConsumer = await prisma.consumer.create({
      data: {
        phoneNumber: phoneNumber1,
        email: email1,
        unspecified: false,
        lastPurchaseAddress: {
          city: 'Gliwice',
        },
      },
    });

    const event = {
      arguments: {
        consumer: {
          phoneNumber: phoneNumber1,
          email: email2,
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
    };

    // when
    const result = await createConsumer(event, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.objectContaining({
        id: existingConsumer.id,
        phoneNumber: phoneNumber1,
        email: email2,
        pastValues: [
          {
            email: email1,
            firstName: null,
            lastName: null,
            phoneNumber: null,
            lastPurchaseAddress: null,
          },
        ],
      })
    );
  });

  it('should throw validation error, if consumer is missing in the payload', async () => {
    // given
    const event = {} as CreateConsumerEvent;

    // when
    await createConsumer(event, context, callback, prisma);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.any(ZodError),
      expect.anything()
    );
  });

  it('returns null, if consumer is missing email, phone number, first and last names', async () => {
    // given
    const event = {
      arguments: {
        consumer: {
          posType: 'unknown',
          posData: {},
        },
        address: {},
      },
    };

    // when
    const result = await createConsumer(event, context, callback, prisma);

    // then
    expect(result).toEqual(null);
  });
});
