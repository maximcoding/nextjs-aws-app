import { Context } from 'aws-lambda';

const facebookMock = {
  createAudience: jest.fn(),
  addUsersToAudience: jest.fn(),
};

jest.mock('@utils/facebook-client', () => () => facebookMock);

import { CreateAudiencesEvent, handler as createAudience } from '.';

describe('facebook createAudience', () => {
  const callback = jest.fn();

  const context = {} as Context;

  beforeEach(() => jest.resetAllMocks());

  it('should return created audience', async () => {
    // given
    const event = {
      arguments: {
        name: 'My perfect audience',
      },
    };
    facebookMock.createAudience.mockResolvedValueOnce({
      data: {
        id: 'new-audience-remote-id',
      },
    });
    facebookMock.addUsersToAudience.mockResolvedValue({});

    // when
    const result = await createAudience(event, context, callback);

    // then
    expect(result).toEqual({
      name: 'My perfect audience',
      integrations: [
        {
          type: 'facebook',
          remoteId: 'new-audience-remote-id',
        },
      ],
    });
  });

  it('should throw an error, if audience name is missing', async () => {
    // given
    facebookMock.createAudience.mockRejectedValue(new Error('Oh noes!'));

    // when
    await createAudience({} as CreateAudiencesEvent, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Audience is missing a name'),
      }),
      expect.anything()
    );
  });

  it('should throw an error, if facebook client returned error', async () => {
    // given
    const event = {
      arguments: {
        name: 'My audience with error',
      },
    };
    facebookMock.createAudience.mockRejectedValue(new Error('Oh noes!'));

    // when
    await createAudience(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Oh noes!'),
      }),
      expect.anything()
    );
  });
});
