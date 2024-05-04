import { Context } from 'aws-lambda';
import { handler as chooseStatisticsDate, ChooseStatisticsDateEvent } from './';

describe('chooseStatisticsDate()', () => {
  const context = {} as Context;

  const callback = jest.fn();

  beforeEach(() => jest.resetAllMocks());

  it('Should return the start of the day before execution, if execution happend in early day hours', async () => {
    const event = {
      arguments: {
        executionDate: new Date('2022-12-17 01:00:00').toISOString(),
      },
    };

    const result = await chooseStatisticsDate(event, context, callback);

    expect(result).toEqual(new Date('2022-12-16 00:00:00').toISOString());
  });

  it('Should return the start of the same day of execution, if execution happend in late day hours', async () => {
    const event = {
      arguments: {
        executionDate: new Date('2022-12-17 23:59:59').toISOString(),
      },
    };

    const result = await chooseStatisticsDate(event, context, callback);

    expect(result).toEqual(new Date('2022-12-17 00:00:00').toISOString());
  });

  it('Should throw an error, if excution date is missing', async () => {
    const event = {} as ChooseStatisticsDateEvent;

    await chooseStatisticsDate(event, context, callback);

    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringMatching('Missing execution date'),
      }),
      expect.anything()
    );
  });

  it('Supports manual generation date', async () => {
    const event = {
      arguments: {
        executionDate: new Date('2022-12-17 15:00:00').toISOString(),
        manualGenerationDate: new Date('2022-12-12 13:00:00').toISOString(),
      },
    };

    const result = await chooseStatisticsDate(event, context, callback);

    expect(result).toEqual(new Date('2022-12-12 00:00:00').toISOString());
  });
});
