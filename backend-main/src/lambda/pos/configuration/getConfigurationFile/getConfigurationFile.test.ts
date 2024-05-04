import { Context } from 'aws-lambda';
import { handler as getConfigurationFile } from '.';
import { ZodError } from 'zod';
import { S3Client } from '@utils/s3-client';

const DEFAULT_CONFIG = [
  {
    key: 'test',
    name: 'Test',
    description: 'Some test description',
    icon: 'test.png',
    integrationType: 'manual',
  },
];

const PL_CONFIG = [
  {
    key: 'pl-test',
    name: 'PL-Test',
    description: 'Some PL test description',
    icon: 'pl-test.png',
    integrationType: 'webhook',
  },
];

describe('getConfigurationFile', () => {
  const context = {} as Context;
  const callback = jest.fn();

  const s3ClientMock = {
    getObjectAsString: jest.fn(),
    putObject: jest.fn(),
    getUrl: jest.fn(),
    getPreSignedUrl: jest.fn(),
    getLegacyPosIntegrationFile: jest.fn(),
  } satisfies S3Client;

  beforeEach(() => {
    s3ClientMock.getObjectAsString.mockImplementation(async (key: string) => {
      if (key === 'pl.json') {
        return JSON.stringify(PL_CONFIG);
      }

      if (key === 'default.json') {
        return JSON.stringify(DEFAULT_CONFIG);
      }

      return null;
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it.each(['pl', 'PL'])(
    'returns config for given country code',
    async (countryCode) => {
      // given
      const event = {
        arguments: {
          countryCode,
        },
        identity: {
          claims: {
            sub: 'something',
          },
        },
      };

      // when
      const result = await getConfigurationFile(
        event,
        context,
        callback,
        s3ClientMock
      );

      // then
      expect(result).toEqual(PL_CONFIG);
    }
  );

  it('returns defaults when missing country code', async () => {
    // given
    const event = {
      arguments: {
        countryCode: '',
      },
      identity: {
        claims: {
          sub: 'something',
        },
      },
    };

    // when
    const result = await getConfigurationFile(
      event,
      context,
      callback,
      s3ClientMock
    );

    // then
    expect(result).toEqual(DEFAULT_CONFIG);
    expect(s3ClientMock.getObjectAsString).toHaveBeenCalledTimes(1);
  });

  it('returns defaults when missing config for given country code', async () => {
    // given
    const event = {
      arguments: {
        countryCode: 'DE',
      },
      identity: {
        claims: {
          sub: 'something',
        },
      },
    };

    // when
    const result = await getConfigurationFile(
      event,
      context,
      callback,
      s3ClientMock
    );

    // then
    expect(result).toEqual(DEFAULT_CONFIG);
    expect(s3ClientMock.getObjectAsString).toHaveBeenCalledTimes(2);
  });

  it.each([
    { countryCode: '', numberOfCalls: 1 },
    { countryCode: 'DE', numberOfCalls: 2 },
  ])('throws error when missing default config', async (testValues) => {
    // given
    s3ClientMock.getObjectAsString.mockResolvedValue(null);

    const event = {
      arguments: {
        countryCode: testValues.countryCode,
      },
      identity: {
        claims: {
          sub: 'something',
        },
      },
    };

    // when
    await getConfigurationFile(event, context, callback, s3ClientMock);

    // then
    expect(s3ClientMock.getObjectAsString).toHaveBeenCalledTimes(
      testValues.numberOfCalls
    );
    expect(callback).toHaveBeenCalledWith(expect.any(Error), null);
  });

  it('throws error when config does not pass parsing', async () => {
    // given
    s3ClientMock.getObjectAsString.mockResolvedValue(
      JSON.stringify([{ test1: 'something', key: 'pos', image: 'ddd' }])
    );

    const event = {
      arguments: {
        countryCode: 'PL',
      },
      identity: {
        claims: {
          sub: 'something',
        },
      },
    };

    // when
    await getConfigurationFile(event, context, callback, s3ClientMock);

    // then
    expect(callback).toHaveBeenCalledWith(expect.any(ZodError), null);
  });
});
