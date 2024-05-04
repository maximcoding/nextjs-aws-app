import { Context } from 'aws-lambda';
import { clear, clearAll, PrismaClient, getClient } from '@utils/prisma';
import ObjectID from 'bson-objectid';

import { CreateConsumersEvent, handler as createConsumers } from './';

let prisma: PrismaClient;

describe('createConsumers', () => {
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

  describe('unspecified consumers', () => {
    it('creates unspecified consumers', async () => {
      // given
      const firstName = `Name-${Math.random()}`;
      const lastName = `LastName-${Math.random()}`;

      const event = {
        arguments: {
          consumers: [
            {
              firstName,
              posType: 'unknown',
              posData: {
                some: 'data',
                from: ['p', 'o', 's'],
              },
            },
            {
              lastName,
              posType: 'unknown',
              posData: {
                some: 'data',
                from: ['p', 'o', 's'],
              },
            },
            {
              firstName,
              lastName,
              posType: 'unknown',
              posData: {
                some: 'data',
                from: ['p', 'o', 's'],
              },
            },
          ],
          address: {
            city: 'City',
          },
        },
      };

      // when
      const result = await createConsumers(event, context, callback, prisma);

      // then
      expect(result).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            firstName,
            lastName: null,
            email: null,
            phoneNumber: null,
            unspecified: true,
            pastValues: [],
          }),
          expect.objectContaining({
            firstName: null,
            lastName,
            email: null,
            phoneNumber: null,
            unspecified: true,
            pastValues: [],
          }),
          expect.objectContaining({
            firstName,
            lastName,
            email: null,
            phoneNumber: null,
            unspecified: true,
            pastValues: [],
          }),
        ])
      );
    });

    it('creates unspecified consumers with store address', async () => {
      // given
      const firstName = `Name-${Math.random()}`;
      const lastName = `LastName-${Math.random()}`;

      const event = {
        arguments: {
          consumers: [
            {
              firstName,
              posType: 'unknown',
              posData: {
                some: 'data',
                from: ['p', 'o', 's'],
              },
            },
            {
              lastName,
              posType: 'unknown',
              posData: {
                some: 'data',
                from: ['p', 'o', 's'],
              },
            },
            {
              firstName,
              lastName,
              posType: 'unknown',
              posData: {
                some: 'data',
                from: ['p', 'o', 's'],
              },
            },
          ],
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
      const result = await createConsumers(event, context, callback, prisma);

      // then
      expect(result).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            firstName,
            lastName: null,
            email: null,
            phoneNumber: null,
            unspecified: true,
            pastValues: [],
            lastPurchaseAddress: {
              addressLine: 'street',
              city: 'city',
              state: 'state',
              postalCode: 'postalCode',
              country: 'country',
              timeZone: 'GMT+1',
            },
          }),
          expect.objectContaining({
            firstName: null,
            lastName,
            email: null,
            phoneNumber: null,
            unspecified: true,
            pastValues: [],
            lastPurchaseAddress: {
              addressLine: 'street',
              city: 'city',
              state: 'state',
              postalCode: 'postalCode',
              country: 'country',
              timeZone: 'GMT+1',
            },
          }),
          expect.objectContaining({
            firstName,
            lastName,
            email: null,
            phoneNumber: null,
            unspecified: true,
            pastValues: [],
            lastPurchaseAddress: {
              addressLine: 'street',
              city: 'city',
              state: 'state',
              postalCode: 'postalCode',
              country: 'country',
              timeZone: 'GMT+1',
            },
          }),
        ])
      );
    });

    it('creates unspecified consumers when not matching existing consumers', async () => {
      // given
      const firstName = `Name-${Math.random()}`;
      const firstName2 = `Name-${Math.random()}`;
      const lastName = `LastName-${Math.random()}`;
      const lastName2 = `LastName-${Math.random()}`;

      const consumer1 = await prisma.consumer.create({
        data: {
          firstName,
          lastName,
          unspecified: true,
          lastPurchaseAddress: {
            city: 'Gliwice',
          },
        },
      });

      const consumer2 = await prisma.consumer.create({
        data: {
          firstName: firstName2,
          unspecified: true,
          lastPurchaseAddress: {
            city: 'Gliwice',
          },
        },
      });

      const event = {
        arguments: {
          consumers: [
            {
              firstName,
              posType: 'unknown',
              posData: {
                some: 'data',
                from: ['p', 'o', 's'],
              },
            },
            {
              lastName,
              posType: 'unknown',
              posData: {
                some: 'data',
                from: ['p', 'o', 's'],
              },
            },
            {
              firstName: firstName2,
              lastName: lastName2,
              posType: 'unknown',
              posData: {
                some: 'data',
                from: ['p', 'o', 's'],
              },
            },
          ],
          address: {
            city: 'Gliwice',
          },
        },
      };

      // when
      const result = await createConsumers(event, context, callback, prisma);

      // then
      expect(result).toEqual(
        expect.arrayContaining([
          {
            firstName,
            lastName: null,
            email: null,
            phoneNumber: null,
            unspecified: true,
            importData: [],
            id: expect.not.stringMatching(consumer1.id),
            lastPurchaseAddress: expect.objectContaining({
              city: 'Gliwice',
            }),
            pastValues: [],
          },
          {
            firstName: null,
            lastName,
            email: null,
            phoneNumber: null,
            unspecified: true,
            importData: [],
            id: expect.not.stringMatching(consumer1.id),
            lastPurchaseAddress: expect.objectContaining({
              city: 'Gliwice',
            }),
            pastValues: [],
          },
          {
            firstName: firstName2,
            lastName: lastName2,
            email: null,
            phoneNumber: null,
            unspecified: true,
            importData: [],
            id: expect.not.stringMatching(consumer2.id),
            lastPurchaseAddress: expect.objectContaining({
              city: 'Gliwice',
            }),
            pastValues: [],
          },
        ])
      );
    });

    it('creates unspecified consumer when existing consumers are not unspecified', async () => {
      // given
      const firstName = `Name-${Math.random()}`;
      const lastName = `LastName-${Math.random()}`;

      await prisma.consumer.create({
        data: {
          firstName,
          lastName,
          email: 'test-email-001',
          unspecified: false,
        },
      });

      await prisma.consumer.create({
        data: {
          firstName,
          lastName,
          phoneNumber: 'phone-number',
          unspecified: false,
        },
      });

      const event = {
        arguments: {
          consumers: [
            {
              firstName,
              lastName,
              posType: 'unknown',
              posData: {
                some: 'data',
                from: ['p', 'o', 's'],
              },
            },
          ],
          address: {
            city: 'Gliwice',
          },
        },
      };

      // when
      const result = await createConsumers(event, context, callback, prisma);

      // then
      expect(result).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            firstName,
            lastName,
            email: null,
            phoneNumber: null,
            unspecified: true,
            pastValues: [],
          }),
        ])
      );
    });

    it('returns already existing unspecified consumers', async () => {
      // given
      const firstName = `Name-${Math.random()}`;
      const lastName = `LastName-${Math.random()}`;

      const consumer1 = await prisma.consumer.create({
        data: {
          firstName,
          lastName,
          unspecified: true,
        },
      });

      const event = {
        arguments: {
          consumers: [
            {
              firstName,
              lastName,
              posType: 'unknown',
              posData: {
                some: 'data',
                from: ['p', 'o', 's'],
              },
            },
          ],
          address: {
            city: 'Gliwice',
          },
        },
      };

      // when
      const result = await createConsumers(event, context, callback, prisma);

      // then
      expect(result).toEqual(
        expect.arrayContaining([
          {
            firstName,
            lastName,
            email: null,
            phoneNumber: null,
            unspecified: true,
            importData: [],
            id: expect.stringMatching(consumer1.id),
            pastValues: [],
            lastPurchaseAddress: expect.objectContaining({
              city: 'Gliwice',
            }),
          },
        ])
      );
    });
  });

  it('should create and return consumers', async () => {
    // given
    const phoneNumber1 = `phone-number-${ObjectID().toHexString()}`;
    const email2 = `email-${ObjectID().toHexString()}`;
    const event = {
      arguments: {
        consumers: [
          {
            phoneNumber: phoneNumber1,
            posType: 'unknown',
            posData: {
              some: 'data',
              from: ['p', 'o', 's'],
            },
          },
          {
            email: email2,
            posType: 'unknown',
            posData: {
              some: 'other-data',
              from: ['p', 'o', 's', 's'],
            },
          },
        ],
        address: {},
      },
    };

    // when
    const result = await createConsumers(event, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          phoneNumber: phoneNumber1,
        }),
        expect.objectContaining({
          email: email2,
        }),
      ])
    );
  });

  it('returns existing consumers', async () => {
    // given
    const phoneNumber1 = `phone-${Math.random()}`;
    const email1 = `email-${Math.random()}`;

    const existingConsumer1 = await prisma.consumer.create({
      data: {
        phoneNumber: phoneNumber1,
        unspecified: false,
      },
    });

    const existingConsumer2 = await prisma.consumer.create({
      data: {
        email: email1,
        unspecified: false,
      },
    });

    const event = {
      arguments: {
        consumers: [
          {
            phoneNumber: phoneNumber1,
            posType: 'unknown',
            posData: {
              some: 'data',
              from: ['p', 'o', 's'],
            },
          },
          {
            email: email1,
            posType: 'unknown',
            posData: {
              some: 'data',
              from: ['p', 'o', 's'],
            },
          },
        ],
        address: {},
      },
    };

    // when
    const result = await createConsumers(event, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: existingConsumer1.id,
          phoneNumber: phoneNumber1,
          pastValues: [],
        }),
        expect.objectContaining({
          id: existingConsumer2.id,
          email: email1,
          pastValues: [],
        }),
      ])
    );
  });

  it('update consumers lastPurchaseAddress', async () => {
    // given
    const phoneNumber1 = `phone-${Math.random()}`;
    const email1 = `email-${Math.random()}`;

    const existingConsumer1 = await prisma.consumer.create({
      data: {
        phoneNumber: phoneNumber1,
        unspecified: false,
      },
    });

    const existingConsumer2 = await prisma.consumer.create({
      data: {
        email: email1,
        unspecified: false,
      },
    });

    const event = {
      arguments: {
        consumers: [
          {
            phoneNumber: phoneNumber1,
            posType: 'unknown',
            posData: {
              some: 'data',
              from: ['p', 'o', 's'],
            },
          },
          {
            email: email1,
            posType: 'unknown',
            posData: {
              some: 'data',
              from: ['p', 'o', 's'],
            },
          },
        ],
        address: {},
      },
    };

    // when
    const result = await createConsumers(event, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: existingConsumer1.id,
          phoneNumber: phoneNumber1,
          pastValues: [],
        }),
        expect.objectContaining({
          id: existingConsumer2.id,
          email: email1,
          pastValues: [],
        }),
      ])
    );
  });

  it('updates consumer data - fills empty properties', async () => {
    // given
    const phoneNumber1 = `phone-${Math.random()}`;
    const email1 = `email-${Math.random()}`;

    const existingConsumer = await prisma.consumer.create({
      data: {
        phoneNumber: phoneNumber1,
        unspecified: false,
      },
    });
    const event = {
      arguments: {
        consumers: [
          {
            phoneNumber: phoneNumber1,
            email: email1,
            firstName: 'FirstName',
            lastName: 'LastName',
            posType: 'unknown',
            posData: {
              some: 'data',
              from: ['p', 'o', 's'],
            },
          },
        ],
        address: {},
      },
    };

    // when
    const result = await createConsumers(event, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: existingConsumer.id,
          phoneNumber: phoneNumber1,
          email: email1,
          firstName: 'FirstName',
          lastName: 'LastName',
          pastValues: [],
        }),
      ])
    );
  });

  it('updates consumer data - saves new phone number / email and names', async () => {
    // given
    const phoneNumber = `phone-${Math.random()}`;
    const email = `email-${Math.random()}`;

    const newPhoneNumber = `new-phone-${Math.random()}`;

    const existingConsumer = await prisma.consumer.create({
      data: {
        phoneNumber,
        email,
        firstName: 'FirstName',
        lastName: 'LastName',
        unspecified: false,
        lastPurchaseAddress: {
          city: 'Gliiwce',
        },
      },
    });

    const event = {
      arguments: {
        consumers: [
          {
            phoneNumber: newPhoneNumber,
            email,
            firstName: 'FirstName-Updated',
            lastName: 'LastName-Updated',
            posType: 'unknown',
            posData: {
              some: 'data',
              from: ['p', 'o', 's'],
            },
          },
        ],
        address: {
          city: 'Gliiwce',
        },
      },
    };

    // when
    const result = await createConsumers(event, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: existingConsumer.id,
          phoneNumber: newPhoneNumber,
          email,
          pastValues: [
            {
              email: null,
              phoneNumber,
              firstName: 'FirstName',
              lastName: 'LastName',
              lastPurchaseAddress: null,
            },
          ],
        }),
      ])
    );
  });

  it('updates consumer data - does not duplicate past values', async () => {
    // given
    const phoneNumber = `phone-${Math.random()}`;
    const email = `email-${Math.random()}`;

    const newPhoneNumber = `new-phone-${Math.random()}`;
    const newEmail = `new-email-${Math.random()}`;

    const existingConsumer = await prisma.consumer.create({
      data: {
        phoneNumber,
        email,
        firstName: 'FirstName',
        lastName: 'LastName',
        unspecified: false,
        lastPurchaseAddress: {
          city: 'Gliwice',
        },
      },
    });

    const event1 = {
      arguments: {
        consumers: [
          {
            phoneNumber,
            email: newEmail,
            firstName: 'FirstName-Updated',
            posType: 'unknown',
            posData: {
              some: 'data',
              from: ['p', 'o', 's'],
            },
          },
        ],
        address: {
          city: 'Gliwice',
        },
      },
    };

    const event2 = {
      arguments: {
        consumers: [
          {
            phoneNumber: newPhoneNumber,
            email: newEmail,
            firstName: 'FirstName',
            lastName: 'LastName-Updated',
            posType: 'unknown',
            posData: {
              some: 'data',
              from: ['p', 'o', 's'],
            },
          },
        ],
        address: {
          city: 'Gliwice',
        },
      },
    };

    const event3 = {
      arguments: {
        consumers: [
          {
            phoneNumber,
            email: newEmail,
            firstName: 'FirstName-Updated',
            lastName: 'LastName',
            posType: 'unknown',
            posData: {
              some: 'data',
              from: ['p', 'o', 's'],
            },
          },
        ],
        address: {
          city: 'Gliwice',
        },
      },
    };

    // when
    const firstCallResult = await createConsumers(
      event1,
      context,
      callback,
      prisma
    );
    const secondCallResult = await createConsumers(
      event2,
      context,
      callback,
      prisma
    );
    const thirdCallResult = await createConsumers(
      event3,
      context,
      callback,
      prisma
    );

    // then
    expect(firstCallResult).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: existingConsumer.id,
          phoneNumber,
          email: newEmail,
          firstName: 'FirstName-Updated',
          lastName: 'LastName',
          pastValues: [
            {
              email,
              phoneNumber: null,
              firstName: 'FirstName',
              lastName: null,
              lastPurchaseAddress: null,
            },
          ],
        }),
      ])
    );

    expect(secondCallResult).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: existingConsumer.id,
          phoneNumber: newPhoneNumber,
          email: newEmail,
          firstName: 'FirstName',
          lastName: 'LastName-Updated',
          pastValues: [
            {
              email,
              phoneNumber: null,
              firstName: 'FirstName',
              lastName: null,
              lastPurchaseAddress: null,
            },
            {
              email: null,
              phoneNumber,
              firstName: 'FirstName-Updated',
              lastName: 'LastName',
              lastPurchaseAddress: null,
            },
          ],
        }),
      ])
    );

    expect(thirdCallResult).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: existingConsumer.id,
          phoneNumber,
          email: newEmail,
          firstName: 'FirstName-Updated',
          lastName: 'LastName',
          pastValues: [
            {
              email,
              phoneNumber: null,
              firstName: 'FirstName',
              lastName: null,
              lastPurchaseAddress: null,
            },
            {
              email: null,
              phoneNumber,
              firstName: 'FirstName-Updated',
              lastName: 'LastName',
              lastPurchaseAddress: null,
            },
            {
              email: null,
              phoneNumber: newPhoneNumber,
              firstName: null,
              lastName: 'LastName-Updated',
              lastPurchaseAddress: null,
            },
          ],
        }),
      ])
    );
  });

  it('updates consumer data - when matching multiple consumers chooses the one to update by phone number', async () => {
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
        consumers: [
          {
            phoneNumber: phoneNumber1,
            email: email1,
            posType: 'unknown',
            posData: {
              some: 'data',
              from: ['p', 'o', 's'],
            },
          },
        ],
        address: {},
      },
    };

    // when
    const result = await createConsumers(event, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: samePhoneConsumer.id,
          phoneNumber: phoneNumber1,
          email: email1,
        }),
      ])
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
        consumers: [
          {
            phoneNumber: phoneNumber1,
            posType: 'unknown',
            posData: {
              some: 'data',
              from: ['p', 'o', 's'],
            },
          },
        ],
        address: {},
      },
    };

    // when
    const result = await createConsumers(event, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: existingConsumer.id,
          phoneNumber: phoneNumber1,
          email: email1,
          pastValues: [],
        }),
      ])
    );
  });

  it('should update lastPurchaseAddress and put its value to pastValues', async () => {
    // given
    const phoneNumber1 = `phone-${Math.random()}`;
    const email1 = `email-${Math.random()}`;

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
        consumers: [
          {
            phoneNumber: phoneNumber1,
            posType: 'unknown',
            posData: {
              some: 'data',
              from: ['p', 'o', 's'],
            },
          },
        ],
        address: {
          city: 'Tel Aviv',
        },
      },
    };

    // when
    const result = await createConsumers(event, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: existingConsumer.id,
          phoneNumber: phoneNumber1,
          email: email1,
          lastPurchaseAddress: expect.objectContaining({
            city: 'Tel Aviv',
          }),
          pastValues: [
            {
              email: null,
              phoneNumber: null,
              firstName: null,
              lastName: null,
              lastPurchaseAddress: expect.objectContaining({ city: 'Gliwice' }),
            },
          ],
        }),
      ])
    );
  });

  it('should update lastPurchaseAddress if its previous value was null', async () => {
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
        consumers: [
          {
            phoneNumber: phoneNumber1,
            posType: 'unknown',
            posData: {
              some: 'data',
              from: ['p', 'o', 's'],
            },
          },
        ],
        address: {
          city: 'Tel Aviv',
        },
      },
    };

    // when
    const result = await createConsumers(event, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: existingConsumer.id,
          phoneNumber: phoneNumber1,
          email: email1,
          lastPurchaseAddress: expect.objectContaining({
            city: 'Tel Aviv',
          }),
          pastValues: [],
        }),
      ])
    );
  });

  it('should not add exactly the same address to past values', async () => {
    // given
    const phoneNumber1 = `phone-${Math.random()}`;
    const email1 = `email-${Math.random()}`;

    await prisma.consumer.create({
      data: {
        phoneNumber: phoneNumber1,
        email: email1,
        unspecified: false,
        pastValues: {
          set: [{ lastPurchaseAddress: { city: 'Tel Aviv' } }],
        },
        lastPurchaseAddress: {
          city: 'Tel Aviv',
        },
      },
    });

    const event = {
      arguments: {
        consumers: [
          {
            phoneNumber: phoneNumber1,
            posType: 'unknown',
            posData: {
              some: 'data',
              from: ['p', 'o', 's'],
            },
          },
        ],
        address: {
          city: 'Gliwice',
        },
      },
    };

    // when
    const result = await createConsumers(event, context, callback, prisma);

    // then
    expect(result && result[0]?.pastValues).toEqual([
      expect.objectContaining({
        lastPurchaseAddress: expect.objectContaining({
          city: 'Tel Aviv',
        }),
      }),
    ]);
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
        consumers: [
          {
            phoneNumber: phoneNumber1,
            email: undefined,
            posType: 'unknown',
            posData: {
              some: 'data',
              from: ['p', 'o', 's'],
            },
          },
        ],
        address: {},
      },
    };

    // when
    const result = await createConsumers(event, context, callback, prisma);

    // then
    expect(result).toEqual(
      expect.arrayContaining([
        expect.not.objectContaining({
          id: existingConsumer.id,
        }),
      ])
    );
  });

  it('should throw validation error, if consumers are missing in the payload', async () => {
    // given
    const event = {} as CreateConsumersEvent;

    // when
    await createConsumers(event, context, callback, prisma);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Missing consumers list'),
      }),
      expect.anything()
    );
  });
});
