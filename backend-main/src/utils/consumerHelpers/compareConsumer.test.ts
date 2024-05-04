import { compareAddress, getValuesToUpdate } from './compareConsumer';
import { Consumer, CreateConsumer } from './types';

describe('compareConsumer', () => {
  describe('compareAddress()', () => {
    it('should return true, if addresses are the same', () => {
      // given
      const address1 = {
        city: 'Gliwice',
        addressLine: 'Zwycięstwa 33',
        country: 'PL',
      };

      const address2 = {
        city: 'Gliwice',
        addressLine: 'Zwycięstwa 33',
        country: 'PL',
      };

      // when
      const result = compareAddress(address1, address2);

      // then
      expect(result).toEqual(true);
    });

    it('should return false, if addresses are not the same', () => {
      // given
      const address1 = {
        city: 'Gliwice',
        addressLine: 'Zwycięstwa 33',
        country: 'PL',
      };

      const address2 = {
        city: 'Gliwijce',
        addressLine: 'Zwycięstwa 33',
        country: 'PL',
      };

      // when
      const result = compareAddress(address1, address2);

      // then
      expect(result).toEqual(false);
    });

    it('should not compare null and undefined values to each other', () => {
      // given
      const address1 = {
        city: 'Gliwice',
        addressLine: 'Zwycięstwa 33',
        country: 'PL',
      };

      const address2 = {
        city: 'Gliwice',
        state: null,
        timeZone: null,
        addressLine: 'Zwycięstwa 33',
        country: 'PL',
      };

      // when
      const result = compareAddress(address1, address2);

      // then
      expect(result).toEqual(true);
    });

    it('should accept null values', () => {
      // given
      const address1 = {
        city: 'Gliwice',
        addressLine: 'Zwycięstwa 33',
        country: 'PL',
      };

      // when
      const result1 = compareAddress(address1, null);
      const result2 = compareAddress(null, address1);

      // then
      expect(result1).toEqual(false);
      expect(result2).toEqual(false);
    });

    it('should return true, if both values are null', () => {
      // given
      const address1 = null;
      const address2 = null;

      // when
      const result = compareAddress(address1, address2);

      // then
      expect(result).toEqual(true);
    });
  });
  describe('getValuesToUpdate', () => {
    it.each([
      {
        properties: ['email'],
        consumer: { email: 'email1@test.com' },
        consumerUpdate: { email: 'email2@test.com' },
        toUpdate: { email: 'email2@test.com' },
        pastValuesToUpdate: { email: 'email1@test.com' },
      },
      {
        properties: ['email'],
        consumer: { email: null },
        consumerUpdate: { email: 'email2@test.com' },
        toUpdate: { email: 'email2@test.com' },
        pastValuesToUpdate: {},
      },
      {
        properties: ['email'],
        consumer: { email: 'email1@test.com' },
        consumerUpdate: { email: undefined },
        toUpdate: {},
        pastValuesToUpdate: {},
      },
      {
        properties: ['email'],
        consumer: {
          email: 'email1@test.com',
          // assuming changes: email1 -> email2 -> email1 and now -> email2
          pastValues: [
            { email: 'email1@test.com' },
            { email: 'email2@test.com' },
          ],
        },
        consumerUpdate: { email: 'email2@test.com' },
        toUpdate: { email: 'email2@test.com' },
        pastValuesToUpdate: {},
      },
      {
        properties: ['email', 'phoneNumber'],
        consumer: { email: 'email1@test.com' },
        consumerUpdate: { email: 'email2@test.com', phoneNumber: '123123123' },
        toUpdate: { email: 'email2@test.com', phoneNumber: '123123123' },
        pastValuesToUpdate: { email: 'email1@test.com' },
      },
      {
        properties: ['email', 'phoneNumber'],
        consumer: { email: 'email1@test.com', phoneNumber: '123123123' },
        consumerUpdate: { email: 'email1@test.com', phoneNumber: undefined },
        toUpdate: {},
        pastValuesToUpdate: {},
      },
      {
        properties: ['email', 'phoneNumber', 'firstName', 'lastName'],
        consumer: {
          email: 'email1@test.com',
          firstName: 'Name',
          pastValues: [],
        },
        consumerUpdate: {
          email: 'email2@test.com',
          phoneNumber: '123123123',
          firstName: 'Name2',
          lastName: 'LastName',
        },
        toUpdate: {
          email: 'email2@test.com',
          phoneNumber: '123123123',
          firstName: 'Name2',
          lastName: 'LastName',
        },
        pastValuesToUpdate: { email: 'email1@test.com', firstName: 'Name' },
      },
      {
        properties: ['importData'],
        consumer: {
          email: 'email1@test.com',
          firstName: 'Name',
          pastValues: [],
          importData: [{ remoteId: 'remote-id', posType: 'square' }],
        },
        consumerUpdate: {
          email: 'email2@test.com',
          phoneNumber: '123123123',
          firstName: 'Name2',
          lastName: 'LastName',
          importData: [{ remoteId: 'remote-id-2', posType: 'square' }],
        },
        toUpdate: {
          importData: [
            { remoteId: 'remote-id-2', posType: 'square' },
            { remoteId: 'remote-id', posType: 'square' },
          ],
        },
        pastValuesToUpdate: {},
      },
      {
        properties: ['importData'],
        consumer: {
          email: 'email1@test.com',
          firstName: 'Name',
          pastValues: [],
          importData: [{ remoteId: 'remote-id', posType: 'square' }],
        },
        consumerUpdate: {
          email: 'email2@test.com',
          phoneNumber: '123123123',
          firstName: 'Name2',
          lastName: 'LastName',
          importData: [{ remoteId: 'remote-id', posType: 'square' }],
        },
        toUpdate: {},
        pastValuesToUpdate: {},
      },
    ])('returns values to update', (testCase) => {
      // given
      const properties = testCase.properties as Array<
        Extract<keyof Consumer, keyof CreateConsumer>
      >;

      const consumer: Consumer = {
        id: 'some-id',
        unspecified: false,
        ...testCase.consumer,
      };

      const consumerUpdate: CreateConsumer = {
        posType: 'unknown',
        posData: { something: 'yes' },
        ...testCase.consumerUpdate,
      };

      // when
      const result = getValuesToUpdate(properties, consumer, consumerUpdate);

      // then
      expect(result).toEqual({
        toUpdate: testCase.toUpdate,
        pastValuesToUpdate: testCase.pastValuesToUpdate,
      });
    });

    it('should reduce importData to 10 entries', () => {
      const properties: Array<Extract<keyof Consumer, keyof CreateConsumer>> = [
        'importData',
      ];

      const consumer: Consumer = {
        id: 'some-id',
        unspecified: false,
        email: 'email1@test.com',
        firstName: 'Name',
        pastValues: [],
        importData: [
          { remoteId: 'remote-id', posType: 'square' },
          { remoteId: 'remote-id2', posType: 'square' },
          { remoteId: 'remote-id3', posType: 'square' },
          { remoteId: 'remote-id4', posType: 'square' },
          { remoteId: 'remote-id5', posType: 'square' },
          { remoteId: 'remote-id6', posType: 'square' },
          { remoteId: 'remote-id7', posType: 'square' },
        ],
      };

      const consumerUpdate: CreateConsumer = {
        posType: 'unknown',
        posData: { something: 'yes' },
        email: 'email2@test.com',
        phoneNumber: '123123123',
        firstName: 'Name2',
        lastName: 'LastName',
        importData: [
          { remoteId: 'remote-id8', posType: 'square' },
          { remoteId: 'remote-id9', posType: 'square' },
          { remoteId: 'remote-id10', posType: 'square' },
          { remoteId: 'remote-id11', posType: 'square' },
          { remoteId: 'remote-id12', posType: 'square' },
        ],
      };

      // when
      const result = getValuesToUpdate(properties, consumer, consumerUpdate);

      // then
      expect(result).toEqual({
        toUpdate: {
          importData: [
            { remoteId: 'remote-id8', posType: 'square' },
            { remoteId: 'remote-id9', posType: 'square' },
            { remoteId: 'remote-id10', posType: 'square' },
            { remoteId: 'remote-id11', posType: 'square' },
            { remoteId: 'remote-id12', posType: 'square' },
            { remoteId: 'remote-id', posType: 'square' },
            { remoteId: 'remote-id2', posType: 'square' },
            { remoteId: 'remote-id3', posType: 'square' },
            { remoteId: 'remote-id4', posType: 'square' },
            { remoteId: 'remote-id5', posType: 'square' },
          ],
        },
        pastValuesToUpdate: {},
      });
    });
  });
});
