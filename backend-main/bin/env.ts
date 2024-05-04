export type Config = {
  stackName: string;
  key: Environment;
  region: Region;
  domain: string;
  type: EnvironmentType;
  domainName: string;
  avatarBucket: AvatarBucket;
};

export enum EnvironmentType {
  DEV = 'DEV',
  PROD = 'PROD',
}

export enum Environment {
  DEV_EAST_1 = 'DEV_EAST_1',
  DEV_WEST_2 = 'DEV_WEST_2',
  PROD_WEST_1 = 'PROD_WEST_1',
  DEV_CENTRAL_1 = 'DEV_CENTRAL_1',
}

export type Region = 'us-west-1' | 'us-west-2' | 'us-east-1' | 'eu-central-1';

export enum AvatarBucket {
  DEV_EAST_1 = 'AVATAR-DEV-EAST-1',
  DEV_WEST_2 = 'AVATAR-DEV-WEST-2',
  DEV_EU_CENTRAL_1 = 'AVATAR-DEV-EU-CENTRAL-1',
  PROD_WEST_1 = 'AVATAR-PROD-WEST-1',
}

const envs: Record<Environment, Config> = {
  [Environment.DEV_WEST_2]: {
    stackName: 'RulrrApiStackDevWest2',
    key: Environment.DEV_WEST_2,
    region: 'us-west-2',
    domainName: 'rulrr.io',
    domain: 'rulrr.io',
    type: EnvironmentType.DEV,
    avatarBucket: AvatarBucket.DEV_WEST_2,
  },
  [Environment.DEV_EAST_1]: {
    stackName: 'RulrrApiStackDev',
    key: Environment.DEV_EAST_1,
    region: 'us-east-1',
    domainName: 'rulrr.io',
    domain: 'dev.rulrr.io',
    type: EnvironmentType.DEV,
    avatarBucket: AvatarBucket.DEV_EAST_1,
  },
  [Environment.PROD_WEST_1]: {
    stackName: 'RulrrApiStackProdWest1',
    key: Environment.PROD_WEST_1,
    region: 'us-west-1',
    domainName: 'rulrr.com',
    domain: 'rulrr.com',
    type: EnvironmentType.PROD,
    avatarBucket: AvatarBucket.PROD_WEST_1,
  },
  [Environment.DEV_CENTRAL_1]: {
    stackName: 'RulrrApiStackDevEUCentral1',
    key: Environment.DEV_CENTRAL_1,
    region: 'eu-central-1',
    domainName: 'rulrr.io',
    domain: 'dev-eu.rulrr.io',
    type: EnvironmentType.DEV,
    avatarBucket: AvatarBucket.DEV_EU_CENTRAL_1,
  },
};

export const getConfig = (env: string | undefined): Config => {
  if (!env) {
    throw new Error('Missing environement variable!');
  }
  const envEnum: Environment | undefined = (<any>Environment)[env];
  if (!envEnum || !envs[envEnum]) {
    throw new Error(`Environment not found: ${env}!`);
  }
  return envs[envEnum];
};
