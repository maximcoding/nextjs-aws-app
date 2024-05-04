import { GetCloverCustomer } from '../validators';
import { Callback, Context } from 'aws-lambda';
import { CloverClient, getClient } from '/opt/nodejs/cloverClient';
import { CreateConsumer } from '../../../consumer/validators';
import { fromCloverCustomerToCreateConsumer } from '../mappers';

type GetCustomerEvent = {
  arguments?: GetCloverCustomer;
};

export const handler = async (
  event: GetCustomerEvent | undefined,
  context: Context,
  callback: Callback,
  cloverClient?: CloverClient
): Promise<CreateConsumer | void> => {
  console.log(JSON.stringify(event), context);

  try {
    const { id, merchantId, longLivedAccessToken } = GetCloverCustomer.parse(
      event?.arguments
    );

    const clover = await getClient(cloverClient);

    const result = await clover.getCustomer(
      id,
      merchantId,
      longLivedAccessToken
    );

    if (!result) {
      throw new Error('Failed to get Clover customer');
    }

    return fromCloverCustomerToCreateConsumer(result);
  } catch (error) {
    console.log(
      'Getting Clover customer failed with an error: ',
      error.message
    );
    callback(error, null);
  }
};
