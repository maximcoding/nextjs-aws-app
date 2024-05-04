import { Context, Callback } from 'aws-lambda';
import { addHours, startOfDay } from 'date-fns';

export type ChooseStatisticsDateEvent = {
  arguments?: {
    executionDate?: string;
    manualGenerationDate?: string;
  };
};

export const handler = async (
  event: ChooseStatisticsDateEvent,
  context: Context,
  callback: Callback
): Promise<string | void> => {
  console.log(JSON.stringify({ event, context }));

  try {
    if (event?.arguments?.manualGenerationDate) {
      console.log('Using manual generation date');

      const manualGenerationDate = new Date(
        event.arguments.manualGenerationDate
      );

      return startOfDay(manualGenerationDate).toISOString();
    }

    if (!event?.arguments?.executionDate) {
      throw new Error('Missing execution date!');
    }

    const executionDate = new Date(event?.arguments.executionDate);

    const statisticsDate = startOfDay(
      // feels like subtracting 12 hours would fit the correct day, as this lambda may be executed aound midnight-ish hours
      addHours(executionDate, -12)
    );

    return statisticsDate.toISOString();
  } catch (err) {
    console.log('Failed to determine the statistics date: ', err.message);
    callback(err, event);
  }
};
