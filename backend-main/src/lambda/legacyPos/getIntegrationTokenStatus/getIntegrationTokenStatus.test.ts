import { Context } from 'aws-lambda';
import addHours from 'date-fns/addHours';
import { LegacyIntegration, S3Client } from '@utils/s3-client';
import { SsmProvider } from '@utils/ssm-provider';
import {
  getClient,
  PrismaClient,
  clear,
  PosIntegrationTokenStatus,
} from '@utils/prisma';
import { handler as getIntegrationTokenStatus } from './';

describe('getIntegrationTokenStatus', () => {
  let prismaClient: PrismaClient;
  const context = {} as Context;
  const callback = () => null;

  const clientId = 'test-client-id';
  const clientSecretKey = 'TestSecret';
  const clientSecret = 'abd-123';
  const hash = 'some-integration-token-hash';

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

  beforeAll(async () => {
    prismaClient = await getClient();
  });

  afterEach(async () => {
    jest.clearAllMocks();
    await clear('PosIntegrationToken', prismaClient);
  });

  afterAll(() => prismaClient.$disconnect());

  it('returns 200 with integration token status', async () => {
    // given
    await prismaClient.posIntegrationToken.create({
      data: {
        clientId,
        status: PosIntegrationTokenStatus.pending,
        expiration: addHours(new Date(), 1),
        token: hash,
        greenInvoices: false,
        tokenExchanged: false,
      },
    });

    const event = {
      queryStringParameters: {
        client_id: clientId,
        client_secret: clientSecret,
        integration_token: hash,
      },
    };

    // when
    const result = await getIntegrationTokenStatus(
      event,
      context,
      callback,
      s3ClientMock,
      ssmProviderMock,
      prismaClient
    );

    // then
    expect(result).toEqual({
      statusCode: '200',
      body: JSON.stringify({
        status: PosIntegrationTokenStatus.pending,
        success: true,
      }),
    });
  });

  it('returns 200 with cancelled status when token expired', async () => {
    // given
    const expiredDate = addHours(new Date(), -2);

    const integrationToken = await prismaClient.posIntegrationToken.create({
      data: {
        clientId,
        status: PosIntegrationTokenStatus.pending,
        expiration: expiredDate,
        token: hash,
        greenInvoices: false,
        tokenExchanged: false,
      },
    });

    const event = {
      queryStringParameters: {
        client_id: clientId,
        client_secret: clientSecret,
        integration_token: hash,
      },
    };

    // when
    const result = await getIntegrationTokenStatus(
      event,
      context,
      callback,
      s3ClientMock,
      ssmProviderMock,
      prismaClient
    );

    // then
    expect(result).toEqual({
      statusCode: '200',
      body: JSON.stringify({ status: PosIntegrationTokenStatus.cancelled }),
    });

    const updatedToken = await prismaClient.posIntegrationToken.findFirst({
      where: {
        id: integrationToken.id,
      },
    });

    expect(updatedToken).toEqual(
      expect.objectContaining({
        status: PosIntegrationTokenStatus.cancelled,
      })
    );
  });

  it.each([
    { client_id: clientId, client_secret: '', integration_token: '' },
    { client_id: '', client_secret: clientSecret, integration_token: '' },
    { client_id: '', client_secret: '', integration_token: hash },
    undefined,
  ])('returns 400 when invalid params', async (eventParams) => {
    // given
    const event = {
      queryStringParameters: eventParams,
    };

    // when
    const result = await getIntegrationTokenStatus(
      event,
      context,
      callback,
      s3ClientMock,
      ssmProviderMock,
      prismaClient
    );

    // then
    expect(result).toEqual({
      statusCode: '400',
      body: JSON.stringify({
        message:
          'Invalid or missing params: "client_id", "client_secret", "integration_token"',
      }),
    });
  });

  it('returns 403 when legacy POS configuration not found for client ID', async () => {
    // given
    const event = {
      queryStringParameters: {
        client_id: 'some-other-client-id',
        client_secret: 'xxx',
        integration_token: hash,
      },
    };

    // when
    const result = await getIntegrationTokenStatus(
      event,
      context,
      callback,
      s3ClientMock,
      ssmProviderMock,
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
        integration_token: hash,
      },
    };

    // when
    const result = await getIntegrationTokenStatus(
      event,
      context,
      callback,
      s3ClientMock,
      ssmProviderMock,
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
        client_secret: 'xxx',
        integration_token: hash,
      },
    };

    // when
    const result = await getIntegrationTokenStatus(
      event,
      context,
      callback,
      s3ClientMock,
      ssmProviderMock,
      prismaClient
    );

    // then
    expect(result).toEqual({
      statusCode: '403',
    });
  });

  it('returns 404 when integration token not found', async () => {
    // given
    await prismaClient.posIntegrationToken.create({
      data: {
        clientId,
        status: PosIntegrationTokenStatus.pending,
        expiration: addHours(new Date(), 1),
        token: hash,
        greenInvoices: false,
        tokenExchanged: false,
      },
    });

    const event = {
      queryStringParameters: {
        client_id: clientId,
        client_secret: clientSecret,
        integration_token: 'not-existing-hash',
      },
    };

    // when
    const result = await getIntegrationTokenStatus(
      event,
      context,
      callback,
      s3ClientMock,
      ssmProviderMock,
      prismaClient
    );

    // then
    expect(result).toEqual({
      statusCode: '404',
      body: JSON.stringify({ message: 'Invalid "integration_token"' }),
    });
  });
});
