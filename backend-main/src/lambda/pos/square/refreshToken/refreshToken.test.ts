import { squareClientMock } from '@utils/square-client/__mocks__/squareClientMock';
import { Context } from 'aws-lambda';

jest.mock('@utils/square-client', () => ({
  getSquareClient: () => squareClientMock,
}));

import { handler as refreshSquareToken } from './';

describe('refreshSquareToken', () => {
  const context = {} as Context;
  const callback = jest.fn();

  afterEach(() => {
    jest.resetAllMocks();
  });

  afterAll(() => {
    jest.resetAllMocks();
  });

  const refreshToken = 'refresh-token-001';
  const event = { arguments: { refreshToken } };

  it('returns new token', async () => {
    // given
    const tokenExpiresAt = new Date();

    squareClientMock.refreshToken.mockResolvedValue({
      results: {
        accessToken: 'access-token-001',
        tokenType: 'bearer',
        expiresAt: tokenExpiresAt,
        merchantId: '123123',
        refreshToken,
      },
    });

    // when
    const result = await refreshSquareToken(event, context, callback);

    // then
    expect(result).toEqual(
      expect.objectContaining({
        accessToken: 'access-token-001',
        expiresAt: tokenExpiresAt,
        refreshToken,
      })
    );
  });

  it.each([
    { event: undefined },
    { event: {} },
    { event: { arguments: {} } },
    { event: { arguments: { refreshToken: undefined } } },
  ])('throws validation error', async (testCase) => {
    // given
    // when
    await refreshSquareToken(testCase.event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining(
          'Refresh Square token error - missing refresh token'
        ),
      }),
      null
    );
  });

  it('catches error from Square Client', async () => {
    // given
    squareClientMock.refreshToken.mockRejectedValue(
      new Error('Square Client Error')
    );

    // when
    await refreshSquareToken(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('Square Client Error'),
      }),
      null
    );
  });

  it('throws error when receives errors is response', async () => {
    // given
    squareClientMock.refreshToken.mockResolvedValue({ errors: ['some-error'] });

    // when
    await refreshSquareToken(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining(
          'Refresh Square token error - errors in response'
        ),
      }),
      null
    );
  });

  it('throws error when response is missing', async () => {
    // given
    squareClientMock.refreshToken.mockResolvedValue({});

    // when
    await refreshSquareToken(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining(
          'Refresh Square token error - missing result'
        ),
      }),
      null
    );
  });

  it('throws error when new token is missing data', async () => {
    // given
    squareClientMock.refreshToken.mockResolvedValue({
      results: {
        tokenType: 'bearer',
        merchantId: '123123',
        refreshToken,
      },
    });

    // when
    await refreshSquareToken(event, context, callback);

    // then
    expect(callback).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining(
          'Refresh Square token error - missing required token data'
        ),
      }),
      null
    );
  });
});
