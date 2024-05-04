import _omit from 'lodash/omit';
import deepMapValues from 'map-values-deep';
import {
  Location as SquareLocation,
  Customer as SquareCustomer,
  Order as SquareOrder,
  Address as SquareAddress,
} from '@utils/square-client';
import { Location, Address } from '../validators';
import { StoreLocation } from '../../store/validators';
import { CreateConsumer } from '../../consumer/validators';
import { CreateOrder } from '../../order/validators';

const getCreateTimeFromSquareOrder = (squareOrder: SquareOrder) => {
  try {
    if (!squareOrder.createdAt) {
      // set creation date to now, if it is not present in the payload
      return new Date();
    }

    return new Date(squareOrder.createdAt);
  } catch (err) {
    console.error('Failed to parse Square createAt date, fallback to "now"');
    return new Date();
  }
};

export const fromSquareStoreLocationToStoreLocationDTO = (
  storeLocation: SquareLocation
): StoreLocation => {
  const addressLine = [
    storeLocation.address?.addressLine1,
    storeLocation.address?.addressLine2,
    storeLocation.address?.addressLine3,
  ]
    .filter((address) => Boolean(address))
    .join('\n');

  return {
    addressLine,
    city: storeLocation.address?.locality,
    state: storeLocation.address?.administrativeDistrictLevel1,
    postalCode: storeLocation.address?.postalCode,
    country: storeLocation.country,
    timeZone: storeLocation.timezone,
  };
};

export const fromSquareOrderToCreateOrder = (
  squareOrder: SquareOrder,
  storeId: string,
  storeCurrency: string,
  options = { omitLineItems: false }
): CreateOrder => ({
  remoteId: squareOrder.id,
  storeId,
  posType: 'square',
  posData: parseSquareData(
    options.omitLineItems ? _omit(squareOrder, 'lineItems') : squareOrder
  ),
  price: squareOrder.totalMoney?.amount?.toString() || '0',
  createTime: getCreateTimeFromSquareOrder(squareOrder),
  currency: squareOrder.totalMoney?.currency || storeCurrency,
});

export const fromSquareCustomerToCreateCustomer = (
  squareCustomer: SquareCustomer
): CreateConsumer => ({
  phoneNumber: squareCustomer.phoneNumber || undefined,
  email: squareCustomer.emailAddress || undefined,
  posData: parseSquareData(squareCustomer),
  remoteId: squareCustomer.id,
  posType: 'square',
  firstName: squareCustomer.givenName || undefined,
  lastName: squareCustomer.familyName || undefined,
  ...(squareCustomer.id
    ? {
        importData: [
          {
            posType: 'square',
            remoteId: squareCustomer.id,
          },
        ],
      }
    : {}),
});

/*
  Square returns some values in a BigInt format. Since all the payload in lambda goes through JSON standard,
  and JSON standard doesn't support BigInt, we need to convert integers to strings

  Duplicated for the time being....
*/
const parseSquareData = (data: unknown) => {
  return deepMapValues(data, (value: unknown) => {
    return typeof value === 'bigint' ? value.toString() : value;
  });
};

export const fromSquareLocationToLocation = (
  squareLocation: SquareLocation
): Location | null => {
  if (squareLocation.id) {
    return {
      id: squareLocation.id,
      name: squareLocation.name,
      businessName: squareLocation.businessName,
      address: fromSquareAddressToAddress(squareLocation.address),
      phoneNumber: squareLocation.phoneNumber,
      timeZone: squareLocation.timezone || '',
    };
  }
  return null;
};

export const fromSquareAddressToAddress = (
  squareAddress: SquareAddress | undefined
): Address | null => {
  if (squareAddress) {
    const address = [
      squareAddress.addressLine1,
      squareAddress.addressLine2,
      squareAddress.addressLine3,
    ]
      .filter((addressLine) => !!addressLine)
      .join('\n');

    const sublocality = [
      squareAddress.sublocality,
      squareAddress.sublocality2,
      squareAddress.sublocality3,
    ]
      .filter((sublocality) => !!sublocality)
      .join('\n');

    const administrativeDistrict = [
      squareAddress.administrativeDistrictLevel1,
      squareAddress.administrativeDistrictLevel2,
      squareAddress.administrativeDistrictLevel3,
    ]
      .filter((sublocality) => !!sublocality)
      .join('\n');

    return {
      address: address,
      locality: squareAddress.locality || '',
      sublocality: sublocality,
      administrativeDistrict: administrativeDistrict,
      postalCode: squareAddress.postalCode || '',
      country: squareAddress.country || '',
      firstName: squareAddress.firstName,
      lastName: squareAddress.lastName,
    };
  }
  return null;
};
