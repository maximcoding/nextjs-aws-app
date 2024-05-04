import { AudienceIntegrationType } from '@utils/prisma';
import { Context } from 'aws-lambda';

const facebookMock = {
  addUsersToAudience: jest.fn(),
};

jest.mock('@utils/facebook-client', () => () => facebookMock);

import { handler as updateAudience } from '.';

describe('addConsumersToStoreAudiences', () => {
  const callback = jest.fn();

  const context = {} as Context;

  beforeEach(() => jest.resetAllMocks());

  it('should call facebook update audience method, with fitting consumers', () => {
    // given
    const consumer = {
      id: 'consumerId',
      firstName: 'Test',
      lastName: 'User',
      lastPurchaseAddress: {
        country: 'FR',
      },
      unspecified: true,
    };

    const storeAudience = {
      name: 'test',
      integrations: [
        {
          type: AudienceIntegrationType.facebook,
          remoteId: 'audience-remote-id',
        },
      ],
      createdAt: new Date('2022-12-17'),
      updatedAt: new Date('2022-12-17'),
      id: 'audienceId',
      storeId: 'store-id',
    };

    const event = {
      arguments: {
        consumers: [consumer],
        storeAudiences: [storeAudience],
      },
    };

    // when
    updateAudience(event, context, callback);

    // then
    expect(facebookMock.addUsersToAudience).toHaveBeenCalledWith({
      audienceId: 'audience-remote-id',
      users: [
        {
          firstName: 'Test',
          lastName: 'User',
        },
      ],
    });
  });

  it('should handle multiple audiences', () => {
    // given
    const consumers = [
      {
        id: 'consumerId1',
        firstName: 'Test',
        lastName: 'User',
        lastPurchaseAddress: {
          country: 'FR',
        },
        unspecified: true,
      },
      {
        id: 'consumerId2',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '505050505',
        lastPurchaseAddress: {
          country: 'US',
          state: 'FL',
        },
        unspecified: false,
      },
      {
        id: 'consumerId3',
        firstName: 'Jane',
        lastName: 'Doe',
        email: 'jane.doe@example.com',
        lastPurchaseAddress: {
          country: 'FR',
        },
        unspecified: false,
      },
    ];

    const storeAudiences = [
      {
        name: 'test',
        integrations: [
          {
            type: AudienceIntegrationType.facebook,
            remoteId: 'audience-remote-id-1',
          },
        ],
        createdAt: new Date('2022-12-17'),
        updatedAt: new Date('2022-12-17'),
        id: 'audienceId1',
        storeId: 'one-store',
      },
      {
        name: 'another-test',
        integrations: [
          {
            type: AudienceIntegrationType.facebook,
            remoteId: 'audience-remote-id-2',
          },
        ],
        createdAt: new Date('2022-12-17'),
        updatedAt: new Date('2022-12-17'),
        id: 'audienceId2',
        storeId: 'another-store',
      },
    ];

    const event = {
      arguments: {
        consumers,
        storeAudiences,
      },
    };

    // when
    updateAudience(event, context, callback);

    // then
    expect(facebookMock.addUsersToAudience).toHaveBeenNthCalledWith(1, {
      audienceId: 'audience-remote-id-1',
      users: expect.arrayContaining([
        {
          firstName: 'Test',
          lastName: 'User',
        },
        {
          firstName: 'Jane',
          lastName: 'Doe',
          email: 'jane.doe@example.com',
        },
        {
          firstName: 'John',
          lastName: 'Doe',
          phoneNumber: '505050505',
        },
      ]),
    });

    expect(facebookMock.addUsersToAudience).toHaveBeenNthCalledWith(2, {
      audienceId: 'audience-remote-id-2',
      users: expect.arrayContaining([
        {
          firstName: 'Test',
          lastName: 'User',
        },
        {
          firstName: 'Jane',
          lastName: 'Doe',
          email: 'jane.doe@example.com',
        },
        {
          firstName: 'John',
          lastName: 'Doe',
          phoneNumber: '505050505',
        },
      ]),
    });
  });
});
