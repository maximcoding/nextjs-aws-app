import { Callback, Context } from 'aws-lambda';
import { fromSquareCustomerToCreateCustomer } from '../mappers';
import { GetSquareCustomers } from '../validators';
import { CreateConsumer } from '../../../consumer/validators';
import { Paginated } from '../../../types';
import { getSquareClient } from '@utils/square-client';

export type GetSquareCustomersEvent = {
  arguments: GetSquareCustomers;
};

export const handler = async (
  event: GetSquareCustomersEvent,
  _context: Context,
  callback: Callback
): Promise<Paginated<CreateConsumer> | undefined> => {
  try {
    const squareClient = await getSquareClient();
    const { cursor, limit, squareAccessToken } = GetSquareCustomers.parse(
      event.arguments
    );

    const appliedLimit = limit || 100;

    const result = await squareClient.getCustomers({
      customerAccessToken: squareAccessToken,
      ...(cursor && typeof cursor === 'string' ? { cursor } : {}),
      limit: appliedLimit,
    });

    if (result.errors && result.errors.length > 0) {
      console.log('Errors: ', JSON.stringify(result.errors));
      throw new Error('Failed to get square customers');
    }

    if (typeof result.customers !== 'object') {
      console.log('Error: failed to retrieve customers');
      throw new Error('Failed to get square customers');
    }

    return {
      elements: result.customers.map(fromSquareCustomerToCreateCustomer),
      limit: appliedLimit,
      cursor: result.cursor || false,
    };
  } catch (error) {
    console.log('Error: ', error);
    callback(error, event);
    return;
  }
};
