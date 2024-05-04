import { Callback, Context } from 'aws-lambda';
import { z } from 'zod';
import { getS3Client, S3Client } from '@utils/s3-client';
import { ErrorCode } from '@utils/errors';
import { GraphQLEvent } from '../../../types';
import { PosConfig } from '../../validators';

type GetConfigurationFileEvent = GraphQLEvent<{ countryCode: string }>;

const DEFAULT_CONFIG = 'default.json';

const parseConfig = (config: string): PosConfig[] => {
  return z.array(PosConfig).parse(JSON.parse(config));
};

export const handler = async (
  event: GetConfigurationFileEvent,
  context: Context,
  callback: Callback,
  s3Client?: S3Client
): Promise<void | PosConfig[]> => {
  console.log(JSON.stringify(event), context);

  try {
    const countryCode = event.arguments?.countryCode || null;

    const configurationByCountry = countryCode
      ? `${countryCode.toLowerCase()}.json`
      : DEFAULT_CONFIG;

    const client = getS3Client(s3Client);

    const result = await client.getObjectAsString(configurationByCountry);

    if (!countryCode && !result) {
      throw new Error(ErrorCode.POS_CONFIGURATION_NOT_FOUND);
    }

    console.log('POS configuration for country: ', countryCode, result);

    if (result) {
      return parseConfig(result);
    }

    console.log('Missing configuration file - fallback to default');

    const defaultConfig = await client.getObjectAsString(DEFAULT_CONFIG);

    if (!defaultConfig) {
      throw new Error(ErrorCode.POS_CONFIGURATION_NOT_FOUND);
    }

    return parseConfig(defaultConfig);
  } catch (error) {
    console.error(
      'Getting POS configuration file failed with an error: ',
      error.message
    );
    callback(error, null);
  }
};
