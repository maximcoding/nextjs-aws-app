import { PhoneNumberFormat, PhoneNumberUtil } from 'google-libphonenumber';

export const parsePhoneNumber = (
  phoneNumber?: string,
  country?: string | null
): string | null => {
  try {
    if (!phoneNumber || !country) {
      throw new Error('Cannot parse phone number - missing number or country');
    }

    const phoneUtil = PhoneNumberUtil.getInstance();

    const parsedNumber = phoneUtil.parseAndKeepRawInput(phoneNumber, country);

    if (!phoneUtil.isValidNumber(parsedNumber)) {
      throw new Error('Invalid phone number');
    }

    return phoneUtil.format(parsedNumber, PhoneNumberFormat.E164);
  } catch (error) {
    console.error('Failed to parse phone number - error: ', error.message);

    return null;
  }
};
