import { AudienceFilterType, AudienceIntegrationType } from '@utils/prisma';
import { Context } from 'aws-lambda';

const facebookMock = {
  addUsersToAudience: jest.fn(),
};

jest.mock('@utils/facebook-client', () => () => facebookMock);

import {
  handler as updateAudience,
  doesConsumerFitsAudience,
  getUpdates,
} from '.';

describe('addConsumersToSharedAudiences', () => {
  const callback = jest.fn();

  const context = {} as Context;

  beforeEach(() => jest.resetAllMocks());

  describe('doesConsumerFitsAudience()', () => {
    it('should return true, if consumers country fits audience filter', () => {
      // given
      const consumer = {
        id: 'consumerId',
        lastPurchaseAddress: {
          country: 'FR',
        },
        unspecified: true,
      };

      const sharedAudience = {
        name: 'test',
        integrations: [],
        createdAt: new Date('2022-12-17'),
        updatedAt: new Date('2022-12-17'),
        id: 'audienceId',
        filterType: AudienceFilterType.country,
        filterValue: 'fr',
      };

      // when
      const result = doesConsumerFitsAudience(consumer, sharedAudience);

      // then
      expect(result).toEqual(true);
    });

    it('should return true, if consumers state fits audience filter', () => {
      // given
      const consumer = {
        id: 'consumerId',
        lastPurchaseAddress: {
          state: 'fl',
        },
        unspecified: true,
      };

      const sharedAudience = {
        name: 'test',
        integrations: [],
        createdAt: new Date('2022-12-17'),
        updatedAt: new Date('2022-12-17'),
        id: 'audienceId',
        filterType: AudienceFilterType.state,
        filterValue: 'fl',
      };

      // when
      const result = doesConsumerFitsAudience(consumer, sharedAudience);

      // then
      expect(result).toEqual(true);
    });

    it('should return false, if consumers state doesnt fit audience filter', () => {
      // given
      const consumer = {
        id: 'consumerId',
        lastPurchaseAddress: {
          state: 'fl',
        },
        unspecified: true,
      };

      const sharedAudience = {
        name: 'test',
        integrations: [],
        createdAt: new Date('2022-12-17'),
        updatedAt: new Date('2022-12-17'),
        id: 'audienceId',
        filterType: AudienceFilterType.state,
        filterValue: 'oh',
      };

      // when
      const result = doesConsumerFitsAudience(consumer, sharedAudience);

      // then
      expect(result).toEqual(false);
    });

    it('should return false, if consumers cuntry doesnt fit audience filter', () => {
      // given
      const consumer = {
        id: 'consumerId',
        lastPurchaseAddress: {
          country: 'fr',
        },
        unspecified: true,
      };

      const sharedAudience = {
        name: 'test',
        integrations: [],
        createdAt: new Date('2022-12-17'),
        updatedAt: new Date('2022-12-17'),
        id: 'audienceId',
        filterType: AudienceFilterType.country,
        filterValue: 'pl',
      };

      // when
      const result = doesConsumerFitsAudience(consumer, sharedAudience);

      // then
      expect(result).toEqual(false);
    });

    it('should return false, if consumers is missing lastPurchaseAddress', () => {
      // given
      const consumer = {
        id: 'consumerId',
        unspecified: true,
      };

      const sharedAudience = {
        name: 'test',
        integrations: [],
        createdAt: new Date('2022-12-17'),
        updatedAt: new Date('2022-12-17'),
        id: 'audienceId',
        filterType: AudienceFilterType.country,
        filterValue: 'pl',
      };

      // when
      const result = doesConsumerFitsAudience(consumer, sharedAudience);

      // then
      expect(result).toEqual(false);
    });
  });

  describe('getUpdates()', () => {
    it('should return list of audience remote id with consumers assigned to them', () => {
      const consumers = [
        {
          id: 'consumer1Id',
          unspecified: true,
          lastPurchaseAddress: {
            country: 'fr',
          },
        },
        {
          id: 'consumer2Id',
          unspecified: true,
          lastPurchaseAddress: {
            state: 'fl',
          },
        },
        {
          id: 'consumer3Id',
          unspecified: true,
        },
        {
          id: 'consumer4Id',
          unspecified: true,
          lastPurchaseAddress: {
            state: 'fl',
          },
        },
      ];

      const sharedAudiences = [
        {
          name: 'test france',
          integrations: [
            {
              type: AudienceIntegrationType.facebook,
              remoteId: 'audienceFR-remote',
            },
          ],
          createdAt: new Date('2022-12-17'),
          updatedAt: new Date('2022-12-17'),
          id: 'audienceFR',
          filterType: AudienceFilterType.country,
          filterValue: 'fr',
        },
        {
          name: 'test florida',
          integrations: [
            {
              type: AudienceIntegrationType.facebook,
              remoteId: 'audienceFL-remote',
            },
          ],
          createdAt: new Date('2022-12-17'),
          updatedAt: new Date('2022-12-17'),
          id: 'audienceFL',
          filterType: AudienceFilterType.state,
          filterValue: 'fl',
        },
      ];

      const result = getUpdates(sharedAudiences, consumers);

      expect(result).toEqual(
        expect.objectContaining({
          'audienceFL-remote': [
            expect.objectContaining({
              id: 'consumer2Id',
            }),
            expect.objectContaining({
              id: 'consumer4Id',
            }),
          ],
          'audienceFR-remote': [
            expect.objectContaining({
              id: 'consumer1Id',
            }),
          ],
        })
      );
    });

    it('should include consumer in multiple audiences', () => {
      const consumers = [
        {
          id: 'consumer1Id',
          unspecified: true,
          lastPurchaseAddress: {
            country: 'fr',
            state: 'fl',
          },
        },
      ];

      const sharedAudiences = [
        {
          name: 'test france',
          integrations: [
            {
              type: AudienceIntegrationType.facebook,
              remoteId: 'audienceFR-remote',
            },
          ],
          createdAt: new Date('2022-12-17'),
          updatedAt: new Date('2022-12-17'),
          id: 'audienceFR',
          filterType: AudienceFilterType.country,
          filterValue: 'fr',
        },
        {
          name: 'test florida',
          integrations: [
            {
              type: AudienceIntegrationType.facebook,
              remoteId: 'audienceFL-remote',
            },
          ],
          createdAt: new Date('2022-12-17'),
          updatedAt: new Date('2022-12-17'),
          id: 'audienceFL',
          filterType: AudienceFilterType.state,
          filterValue: 'fl',
        },
      ];

      const result = getUpdates(sharedAudiences, consumers);

      expect(result).toEqual(
        expect.objectContaining({
          'audienceFL-remote': [
            expect.objectContaining({
              id: 'consumer1Id',
            }),
          ],
          'audienceFR-remote': [
            expect.objectContaining({
              id: 'consumer1Id',
            }),
          ],
        })
      );
    });

    it('should ignore audiences without facebook integrations', () => {
      const consumers = [
        {
          id: 'consumer1Id',
          unspecified: true,
          lastPurchaseAddress: {
            country: 'fr',
          },
        },
        {
          id: 'consumer2Id',
          unspecified: true,
          lastPurchaseAddress: {
            state: 'fl',
          },
        },
        {
          id: 'consumer3Id',
          unspecified: true,
        },
        {
          id: 'consumer4Id',
          unspecified: true,
          lastPurchaseAddress: {
            state: 'fl',
          },
        },
      ];

      const sharedAudiences = [
        {
          name: 'test france',
          integrations: [
            {
              type: AudienceIntegrationType.facebook,
              remoteId: 'audienceFR-remote',
            },
          ],
          createdAt: new Date('2022-12-17'),
          updatedAt: new Date('2022-12-17'),
          id: 'audienceFR',
          filterType: AudienceFilterType.country,
          filterValue: 'fr',
        },
        {
          name: 'test florida',
          integrations: [],
          createdAt: new Date('2022-12-17'),
          updatedAt: new Date('2022-12-17'),
          id: 'audienceFL',
          filterType: AudienceFilterType.state,
          filterValue: 'fl',
        },
      ];

      const result = getUpdates(sharedAudiences, consumers);

      expect(result).toEqual(
        expect.objectContaining({
          'audienceFR-remote': [
            expect.objectContaining({
              id: 'consumer1Id',
            }),
          ],
        })
      );
    });
  });

  describe('handler()', () => {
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

      const sharedAudience = {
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
        filterType: AudienceFilterType.country,
        filterValue: 'fr',
      };

      const event = {
        arguments: {
          consumers: [consumer],
          sharedAudiences: [sharedAudience],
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

      const sharedAudiences = [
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
          filterType: AudienceFilterType.country,
          filterValue: 'fr',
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
          filterType: AudienceFilterType.state,
          filterValue: 'fl',
        },
      ];

      const event = {
        arguments: {
          consumers,
          sharedAudiences,
        },
      };

      // when
      updateAudience(event, context, callback);

      // then
      expect(facebookMock.addUsersToAudience).toHaveBeenNthCalledWith(1, {
        audienceId: 'audience-remote-id-1',
        users: [
          {
            firstName: 'Test',
            lastName: 'User',
          },
          {
            firstName: 'Jane',
            lastName: 'Doe',
            email: 'jane.doe@example.com',
          },
        ],
      });

      expect(facebookMock.addUsersToAudience).toHaveBeenNthCalledWith(2, {
        audienceId: 'audience-remote-id-2',
        users: [
          {
            firstName: 'John',
            lastName: 'Doe',
            phoneNumber: '505050505',
          },
        ],
      });
    });
  });
});
