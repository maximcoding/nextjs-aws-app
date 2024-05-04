import { z } from 'zod';
import squareClientFactory from '.';
import { getClient } from '@utils/ssm-provider';
import type { SquareClientProps } from './types';

export const SquareClientPropsSchema = z.object({
  clientId: z.string(),
  clientSecret: z.string(),
  accessToken: z.string(),
  squareEnv: z.union([z.literal('production'), z.literal('sandbox')]),
});

export const isSquareClientProps = (
  payload: unknown
): payload is SquareClientProps =>
  SquareClientPropsSchema.safeParse(payload).success;

export const getSquareClient = async () => {
  const client = getClient();

  const squareCredentials = await client.getSecret<SquareClientProps>(
    'SquareCredentials',
    true
  );

  if (!isSquareClientProps(squareCredentials)) {
    console.error({ squareCredentials });
    throw new Error('SqaureCredentials are incompatible');
  }

  const squareClient = squareClientFactory(squareCredentials);
  return squareClient;
};
