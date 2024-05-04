import { Context } from 'aws-lambda';
import { LegacyIntegration, S3Client } from '@utils/s3-client';
import { SsmProvider } from '@utils/ssm-provider';
import {
  getClient,
  PrismaClient,
  clear,
  PosIntegrationTokenStatus,
} from '@utils/prisma';
import { handler as generateIntegrationToken } from './';
import { CryptoUtils } from '/opt/nodejs/cryptoUtils';

describe('generateIntegrationToken', () => {
  let prismaClient: PrismaClient;
  const context = {} as Context;
  const callback = () => null;

  const clientId = 'test-client-id';
  const clientSecretKey = 'TestSecret';
  const clientSecret = 'abd-123';
  const hash = 'abc-hash';

  const testLegacyIntegrationConfiguration: LegacyIntegration[] = [
    {
      clientId,
      clientSecret: clientSecretKey,
      type: 'testpos',
      icon: 'test.png',
      greenInvoicesIntegration: false,
    },
    {
      clientId: 'another-client-id',
      clientSecret: 'NotExisting',
      type: 'test2pos',
      icon: 'test2.png',
      greenInvoicesIntegration: false,
    },
  ];

  const s3ClientMock = {
    getObjectAsString: jest.fn(),
    getPreSignedUrl: jest.fn(),
    putObject: jest.fn(),
    getUrl: jest.fn(),
    getLegacyPosIntegrationFile: jest
      .fn()
      .mockResolvedValue(testLegacyIntegrationConfiguration),
  } satisfies S3Client;

  const ssmProviderMock = {
    getSecret: jest.fn().mockImplementation((key: string) => {
      if (key === clientSecretKey) {
        return clientSecret;
      }

      throw new Error('Secret not found');
    }),
    getProperty: jest.fn(),
  } satisfies SsmProvider;

  const cryptoUtilsMock = {
    createHash: jest.fn().mockReturnValue(hash),
    createFacebookHash: jest.fn(),
  } satisfies CryptoUtils;

  beforeAll(async () => {
    prismaClient = await getClient();
  });

  afterEach(async () => {
    jest.clearAllMocks();
    await clear('PosIntegrationToken', prismaClient);
  });

  afterAll(() => prismaClient.$disconnect());

  it('returns 200 with integration token', async () => {
    // given
    const event = {
      queryStringParameters: {
        client_id: clientId,
        client_secret: clientSecret,
      },
    };

    // when
    const result = await generateIntegrationToken(
      event,
      context,
      callback,
      s3ClientMock,
      ssmProviderMock,
      cryptoUtilsMock,
      prismaClient
    );

    // then
    expect(result).toEqual({
      statusCode: '200',
      body: JSON.stringify({ integrationToken: hash, success: true }),
    });

    const foundIntegrationToken =
      await prismaClient.posIntegrationToken.findFirst({
        where: {
          token: hash,
        },
      });

    expect(foundIntegrationToken).toEqual(
      expect.objectContaining({
        clientId,
        status: PosIntegrationTokenStatus.pending,
        greenInvoices: false,
      })
    );
  });

  it.each([
    { client_id: clientId, client_secret: '' },
    { client_id: '', client_secret: clientSecret },
    undefined,
  ])('returns 400 when invalid params', async (eventParams) => {
    // given
    const event = {
      queryStringParameters: eventParams,
    };

    // when
    const result = await generateIntegrationToken(
      event,
      context,
      callback,
      s3ClientMock,
      ssmProviderMock,
      cryptoUtilsMock,
      prismaClient
    );

    // then
    expect(result).toEqual({
      statusCode: '400',
      body: JSON.stringify({
        message: 'Invalid or missing params: "client_id", "client_secret"',
      }),
    });
  });

  it('returns 403 when legacy POS configuration not found for client ID', async () => {
    // given
    const event = {
      queryStringParameters: {
        client_id: 'some-other-client-id',
        client_secret: 'xxx',
      },
    };

    // when
    const result = await generateIntegrationToken(
      event,
      context,
      callback,
      s3ClientMock,
      ssmProviderMock,
      cryptoUtilsMock,
      prismaClient
    );

    // then
    expect(result).toEqual({
      statusCode: '403',
    });
  });

  it('returns 500 for missing client secret', async () => {
    // given
    const event = {
      queryStringParameters: {
        client_id: 'another-client-id',
        client_secret: 'xxx',
      },
    };

    // when
    const result = await generateIntegrationToken(
      event,
      context,
      callback,
      s3ClientMock,
      ssmProviderMock,
      cryptoUtilsMock,
      prismaClient
    );

    // then
    expect(result).toEqual({
      statusCode: '500',
    });
  });

  it('returns 403 when provided client secret does not match existing client secret', async () => {
    // given
    const event = {
      queryStringParameters: {
        client_id: clientId,
        client_secret: 'xxx-yyy',
      },
    };

    // when
    const result = await generateIntegrationToken(
      event,
      context,
      callback,
      s3ClientMock,
      ssmProviderMock,
      cryptoUtilsMock,
      prismaClient
    );

    // then
    expect(result).toEqual({
      statusCode: '403',
    });
  });
});
