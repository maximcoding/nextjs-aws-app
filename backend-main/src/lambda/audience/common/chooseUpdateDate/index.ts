import { Context, Callback } from 'aws-lambda';
import { addDays, parseISO } from 'date-fns';

const AudienceUpdateIntervalInDays = 3;

export type ChooseAudienceUpdateDateEvent = {
  arguments: {
    executionDate: string;
  };
};

export const handler = async (
  event: ChooseAudienceUpdateDateEvent,
  context: Context,
  callback: Callback
): Promise<string | void> => {
  console.log(JSON.stringify(event), context);
  try {
    if (!event.arguments.executionDate) {
      throw new Error('Missing execution date!');
    }

    const updateDate = parseISO(event.arguments.executionDate);

    return addDays(updateDate, -AudienceUpdateIntervalInDays).toISOString();
  } catch (err) {
    console.log('Failed to choose audience update date: ', err.message);
    if (err.response) {
      console.log('Error response: ', err.response);
    }
    callback(err, event);
  }
};
