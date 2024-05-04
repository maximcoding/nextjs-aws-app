import { PrismaClient } from '@prisma/client';
import { getClient as getSSMClient } from '@utils/ssm-provider';
import setupSoftDeleteMiddleware from './middlewares/softDelete';
import { DatabaseCredentials } from './validators';

export * from '@prisma/client';

let _client: PrismaClient;

export type PrismaTransaction = Omit<
  PrismaClient,
  '$connect' | '$disconnect' | '$on' | '$transaction' | '$use'
>;

export const prepareDatabaseUrl = ({
  username,
  password,
  host,
  collectionName,
}: DatabaseCredentials) =>
  `mongodb+srv://${username}:${password}@${host}/${collectionName}?authSource=admin&retryWrites=true&w=majority`;

export const getDatabaseUrl = async () => {
  if (process.env.DATABASE_URL) {
    return process.env.DATABASE_URL;
  }

  const ssmProvider = getSSMClient();
  const credentials = await ssmProvider.getSecret<DatabaseCredentials>(
    'MongoDBClusterCredentials',
    true
  );

  const databaseCredentials = DatabaseCredentials.parse(credentials);

  return prepareDatabaseUrl(databaseCredentials);
};

/**
 * This method is responsible for keeping and returning single instance of PrismaClient.
 * In case of lambdas it doesn't really matter, as every lambda contains it's own instance in the bundle.
 * But for the tests sake, we have to control it
 *
 * @param client
 * @returns prisma client
 */
export const getClient = async (client?: PrismaClient) => {
  if (client) {
    return client;
  }

  if (!_client) {
    console.log('Creating new PrismaClient');
    const url = await getDatabaseUrl();
    _client = new PrismaClient({
      datasources: {
        db: {
          url,
        },
      },
      log: ['warn', 'error'],
    });

    setupSoftDeleteMiddleware(_client, {
      collections: ['Store', 'Group'],
    });
  }
  return _client;
};

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const clearAll = async (_: PrismaClient): Promise<unknown> => {
  throw new Error('Noop! Only available in tests.');
};

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const clear = async (_1: string, _2: PrismaClient): Promise<unknown> => {
  throw new Error('Noop! Only available in tests.');
};
