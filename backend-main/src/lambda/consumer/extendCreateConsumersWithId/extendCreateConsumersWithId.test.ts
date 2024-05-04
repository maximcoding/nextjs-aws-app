import { Context } from 'aws-lambda';
import { ZodError } from 'zod';

import {
  handler as extendConsumersWithSquareId,
  ExtendCreateConsumersWithIdEvent,
} from './';

describe('extendCreateConsumerWithId()', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  const context = {} as Context;

  const callback = jest.fn();

  it('should return CreateConsumerWithId instance', async () => {
    // given
    const consumers = [
      {
        id: 'consumer-id-1',
        email: 'consumer1@email.com',
        phoneNumber: '0-customer-1',
        firstName: null,
        lastName: null,
        unspecified: false,
      },
      {
        id: 'consumer-id-2',
        email: 'consumer2@email.com',
        phoneNumber: null,
        firstName: null,
        lastName: null,
        unspecified: false,
      },
      {
        id: 'consumer-id-3',
        email: null,
        phoneNumber: '0-customer-3',
        firstName: null,
        lastName: null,
        unspecified: false,
      },
      {
        id: 'consumer-id-4',
        email: null,
        phoneNumber: null,
        firstName: 'firstName-4',
        lastName: null,
        unspecified: true,
      },
      {
        id: 'consumer-id-5',
        email: null,
        phoneNumber: null,
        firstName: 'firstName-5',
        lastName: 'lastName-5',
        unspecified: true,
      },
    ];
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
    const event = {
      arguments: {
        consumers,
        createConsumers,
      },
    };

    // when
    const result = await extendConsumersWithSquareId(event, context, callback);

    // then
    expect(result).toEqual(
      expect.arrayContaining([
        {
          id: 'consumer-id-1',
          email: 'consumer1@email.com',
          phoneNumber: '0-customer-1',
          remoteId: 'remote-consumer-id-1',
          posData: {},
          posType: 'unknown',
        },
        {
          id: 'consumer-id-2',
          email: 'consumer2@email.com',
          remoteId: 'remote-consumer-id-2',
          posData: {},
          posType: 'unknown',
        },
        {
          id: 'consumer-id-3',
          phoneNumber: '0-customer-3',
          remoteId: 'remote-consumer-id-3',
          posData: {},
          posType: 'unknown',
        },
        {
          id: 'consumer-id-4',
          firstName: 'firstName-4',
          remoteId: 'remote-consumer-id-4',
          posData: {},
          posType: 'unknown',
        },
        {
          id: 'consumer-id-5',
          firstName: 'firstName-5',
          lastName: 'lastName-5',
          remoteId: 'remote-consumer-id-5',
          posData: {},
          posType: 'unknown',
        },
      ])
    );
  });

  it('should filter out consumers without matching square id', async () => {
    // given
    const consumers = [
      {
        id: 'consumer-id-1',
        email: 'consumer1@email.com',
        phoneNumber: '0-customer-1',
        unspecified: false,
      },
      {
        id: 'consumer-id-2',
        email: 'consumer2@email.com',
        phoneNumber: null,
        unspecified: false,
      },
      {
        id: 'consumer-id-3',
        email: null,
        phoneNumber: '0-customer-3',
        unspecified: false,
      },
    ];
    const createConsumers = [
      {
        remoteId: 'remote-consumer-id-1',
        email: 'consumer1@email.com',
        phoneNumber: '0-customer-1',
        posType: 'unknown',
        posData: {},
      },
      {
        remoteId: 'remote-consumer-id-3',
        phoneNumber: '0-customer-3',
        posType: 'unknown',
        posData: {},
      },
    ];
    const event = {
      arguments: {
        consumers,
        createConsumers,
      },
    };

    // when
    const result = await extendConsumersWithSquareId(event, context, callback);

    // then
    expect(result).toEqual(
      expect.not.arrayContaining([
        {
          id: 'consumer-id-2',
        },
      ])
    );
  });

  it('should throw validation error if payload is missing', async () => {
    // given
    const event = {
      arguments: {},
    } as ExtendCreateConsumersWithIdEvent;

    // when
    await extendConsumersWithSquareId(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.any(ZodError),
      expect.anything()
    );
  });
});
