import { CloverCustomer, CloverOrder } from '@utils/clover-client';
import { GetMerchantResponse } from '/opt/nodejs/cloverClient';
import { CloverMerchant } from './validators';
import { CreateOrder } from '../../order/validators';
import { CreateConsumer } from '../../consumer/validators';

export const fromCloverMerchantResponseToCloverMerchant = (
  cloverMerchantResponse: GetMerchantResponse,
  countryCurrency: string
): CloverMerchant => {
  const addressLine = [
    cloverMerchantResponse.address?.address1,
    cloverMerchantResponse.address?.address2,
    cloverMerchantResponse.address?.address3,
  ]
    .filter((address) => Boolean(address))
    .join('\n');

  return {
    id: cloverMerchantResponse.id,
    businessName: cloverMerchantResponse.name,
    addressLine,
    country: cloverMerchantResponse.address?.country,
    city: cloverMerchantResponse.address?.city,
    state: cloverMerchantResponse.address?.state,
    postalCode: cloverMerchantResponse.address?.zip,
    currency:
      cloverMerchantResponse.properties?.defaultCurrency || countryCurrency,
  };
};

export const fromCloverOrderToCreateOrder = (
  cloverOrder: CloverOrder,
  storeId: string,
  storeCurrency: string
): CreateOrder => {
  let orderCreateTime: Date;

  try {
    orderCreateTime = cloverOrder.createdTime
      ? new Date(cloverOrder.createdTime)
      : new Date();
  } catch {
    orderCreateTime = new Date();
  }

  return {
    remoteId: cloverOrder.id,
    posType: 'clover',
    storeId,
    createTime: orderCreateTime,
    posData: cloverOrder,
    price: cloverOrder.total?.toString() || '0',
    currency: cloverOrder.currency || storeCurrency,
  };
};

export const fromCloverCustomerToCreateConsumer = (
  customer: CloverCustomer
): CreateConsumer => {
  const primaryEmail =
    customer.emailAddresses.elements.length > 1
      ? customer.emailAddresses.elements.find((email) => email.primaryEmail)
          ?.emailAddress || customer.emailAddresses.elements[0].emailAddress
      : customer.emailAddresses.elements[0]?.emailAddress;

  return {
    phoneNumber: customer.phoneNumbers.elements[0]?.phoneNumber || undefined,
    email: primaryEmail || undefined,
    posType: 'clover',
    posData: customer,
    remoteId: customer.id,
    firstName: customer.firstName || undefined,
    lastName: customer.lastName || undefined,
    importData: [
      {
        posType: 'clover',
        remoteId: customer.id,
      },
    ],
  };
};
