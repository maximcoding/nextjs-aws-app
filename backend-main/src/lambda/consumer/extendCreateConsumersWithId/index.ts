import { Callback, Context } from 'aws-lambda';
import { extendCreateConsumerWithId } from '@utils/consumer-helpers';
import {
  CreateConsumerWithId,
  ExtendCreateConsumersWithId,
} from '../validators';

export type ExtendCreateConsumersWithIdEvent = {
  arguments: ExtendCreateConsumersWithId;
};

export const handler = async (
  event: ExtendCreateConsumersWithIdEvent,
  _context: Context,
  callback: Callback
): Promise<CreateConsumerWithId[] | void> => {
  console.log('event: ', event);

  try {
    const args = ExtendCreateConsumersWithId.parse(event.arguments);

    const createConsumersWithId = args.consumers.map((consumer) =>
      extendCreateConsumerWithId(consumer, args.createConsumers)
    );

    return createConsumersWithId.filter(
      (consumer): consumer is CreateConsumerWithId => Boolean(consumer)
    );
  } catch (error) {
    callback(error, event);
  }
};
