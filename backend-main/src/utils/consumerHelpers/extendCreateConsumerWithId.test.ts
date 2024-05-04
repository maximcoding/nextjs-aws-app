import { extendCreateConsumerWithId } from './';

describe('extendCreateConsumerWithId', () => {
  const createConsumers = [
    {
      remoteId: 'remote-consumer-id-1',
      email: 'consumer1@email.com',
      phoneNumber: '0-customer-1',
      posType: 'unknown',
      posData: {},
    },
    {
      remoteId: 'remote-consumer-id-2',
      email: 'consumer2@email.com',
      posType: 'unknown',
      posData: {},
    },
    {
      remoteId: 'remote-consumer-id-3',
      phoneNumber: '0-customer-3',
      posType: 'unknown',
      posData: {},
    },
    {
      remoteId: 'remote-consumer-id-4',
      firstName: 'firstName-4',
      posType: 'unknown',
      posData: {},
    },
    {
      remoteId: 'remote-consumer-id-5',
      firstName: 'firstName-5',
      lastName: 'lastName-5',
      posType: 'unknown',
      posData: {},
    },
  ];

  it.each([
    {
      consumer: {
        id: 'consumer-id-1',
        email: 'consumer1@email.com',
        phoneNumber: '0-customer-1',
        firstName: null,
        lastName: null,
        unspecified: false,
      },
      result: {
        id: 'consumer-id-1',
        email: 'consumer1@email.com',
        phoneNumber: '0-customer-1',
        remoteId: 'remote-consumer-id-1',
        posData: {},
        posType: 'unknown',
      },
    },
    {
      consumer: {
        id: 'consumer-id-2',
        email: 'consumer2@email.com',
        phoneNumber: null,
        firstName: null,
        lastName: null,
        unspecified: false,
      },
      result: {
        id: 'consumer-id-2',
        email: 'consumer2@email.com',
        remoteId: 'remote-consumer-id-2',
        posData: {},
        posType: 'unknown',
      },
    },
    {
      consumer: {
        id: 'consumer-id-3',
        email: null,
        phoneNumber: '0-customer-3',
        firstName: null,
        lastName: null,
        unspecified: false,
      },
      result: {
        id: 'consumer-id-3',
        phoneNumber: '0-customer-3',
        remoteId: 'remote-consumer-id-3',
        posData: {},
        posType: 'unknown',
      },
    },
    {
      consumer: {
        id: 'consumer-id-4',
        email: null,
        phoneNumber: null,
        firstName: 'firstName-4',
        lastName: null,
        unspecified: true,
      },
      result: {
        id: 'consumer-id-4',
        firstName: 'firstName-4',
        remoteId: 'remote-consumer-id-4',
        posData: {},
        posType: 'unknown',
      },
    },
    {
      consumer: {
        id: 'consumer-id-5',
        email: null,
        phoneNumber: null,
        firstName: 'firstName-5',
        lastName: 'lastName-5',
        unspecified: true,
      },
      result: {
        id: 'consumer-id-5',
        firstName: 'firstName-5',
        lastName: 'lastName-5',
        remoteId: 'remote-consumer-id-5',
        posData: {},
        posType: 'unknown',
      },
    },
    {
      consumer: {
        id: 'consumer-id-6',
        email: null,
        phoneNumber: null,
        firstName: null,
        lastName: 'lastName-6',
        unspecified: true,
      },
      result: null,
    },
  ])('returns createConsumer with id', (testValues) => {
    // given
    // when
    const result = extendCreateConsumerWithId(
      testValues.consumer,
      createConsumers
    );

    // then
    expect(result).toEqual(testValues.result);
  });
});
