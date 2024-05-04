import { Address as DBAddress } from '@utils/prisma';
import { Address } from './validators';

export const mapLocationAddressToDBAddress = (
  address: Address,
  timeZone: string
): DBAddress => ({
  addressLine: address.address,
  city: address.locality,
  state: address.administrativeDistrict,
  postalCode: address.postalCode,
  country: address.country,
  timeZone,
});
