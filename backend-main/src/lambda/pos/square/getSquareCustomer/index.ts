import { Callback, Context } from 'aws-lambda';
import { fromSquareCustomerToCreateCustomer } from '../mappers';
import { CreateConsumer } from '../../../consumer/validators';
import { GetSquareCustomer } from '../validators';
import { getSquareClient } from '@utils/square-client';

export type GetSquareCustomerEvent = {
  arguments: {
    squareAccessToken: string;
    squareCustomerId: string;
  };
};

export const handler = async (
  event: GetSquareCustomerEvent,
  _context: Context,
  callback: Callback
): Promise<CreateConsumer | undefined> => {
  console.log('event: ', event);

  const squareClient = await getSquareClient();
  try {
    const args = GetSquareCustomer.parse(event.arguments);

    const result = await squareClient.getCustomer({
      customerAccessToken: args.squareAccessToken,
      customerId: args.squareCustomerId,
    });

    console.log('Get Square Customer result: ', result);

    if (result.errors && result.errors.length > 0) {
      console.log('Errors: ', JSON.stringify(result.errors));
      throw new Error('Failed to get square customer');
    }

    if (!result.customer) {
      console.log('Error: failed to retrieve customer');
      throw new Error('Failed to get square customer');
    }

    return fromSquareCustomerToCreateCustomer(result.customer);
  } catch (error) {
    console.log('Error: ', error.message);
    callback(error, event);
    return;
  }
};
