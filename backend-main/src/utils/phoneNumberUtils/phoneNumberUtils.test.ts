import { parsePhoneNumber } from './';

describe('phoneNumberUtils', () => {
  describe('parsePhoneNumber', () => {
    it('parses number', () => {
      // given
      const phoneNumber = '2392009515';
      const country = 'US';

      // when
      const result = parsePhoneNumber(phoneNumber, country);

      // then
      expect(result).toEqual('+12392009515');
    });

    it.each([
      { phoneNumber: '123456789', country: undefined },
      { phoneNumber: undefined, country: 'US' },
    ])('returns null for missing param', (params) => {
      // given
      // when
      const result = parsePhoneNumber(params.phoneNumber, params.country);

      // then
      expect(result).toEqual(null);
    });

    it('returns null for invalid country code', () => {
      // given
      const phoneNumber = '2392009515';
      const country = 'United States';

      // when
      const result = parsePhoneNumber(phoneNumber, country);

      // then
      expect(result).toEqual(null);
    });

    it('returns null for invalid phone number', () => {
      // given
      const phoneNumber = '0000000';
      const country = 'IL';

      // when
      const result = parsePhoneNumber(phoneNumber, country);

      // then
      expect(result).toEqual(null);
    });
  });
});
