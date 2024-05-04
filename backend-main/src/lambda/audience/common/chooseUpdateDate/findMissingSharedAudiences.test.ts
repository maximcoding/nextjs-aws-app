import { Context } from 'aws-lambda';
import {
  handler as chooseAudienceUpdateDate,
  ChooseAudienceUpdateDateEvent,
} from '.';

describe('chooseAudienceUpdateDate()', () => {
  const context = {} as Context;

  const callback = jest.fn();

  it('should return the midnight of the day 3 days ago', async () => {
    // given
    const event = {
      arguments: {
        executionDate: new Date('2022-12-17').toISOString(),
      },
    };

    // when
    const result = await chooseAudienceUpdateDate(event, context, callback);

    // then
    expect(result).toEqual(new Date('2022-12-14').toISOString());
  });

  it('should throw error, if execution time in event is missing', async () => {
    // given
    const event = {
      arguments: {},
    } as ChooseAudienceUpdateDateEvent;

    // when
    await chooseAudienceUpdateDate(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Missing execution date'),
      }),
      expect.anything()
    );
  });
});
