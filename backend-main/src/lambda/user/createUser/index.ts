import { Context, Callback } from 'aws-lambda';
import { getClient, PrismaClient } from '@utils/prisma';
import { CognitoUser, User } from '../validators';
import { fromDBUserToUser } from '../mappers';

export const handler = async (
  event: {
    input: CognitoUser;
  },
  context: Context,
  callback: Callback,
  prismaClient: PrismaClient
): Promise<User | null> => {
  CognitoUser.parse(event.input);

  const prisma = await getClient(prismaClient);

  if (event.input.cognitoId) {
    const date = new Date();
    const params = {
      cognitoId: event.input.cognitoId,
      email: event.input.email,
      firstName: event.input.firstName,
      lastName: event.input.lastName,
      phoneNumber: event.input.phoneNumber,
      dialingCode: event.input.dialingCode,
      countryCode: event.input.countryCode,
      createdAt: date.toISOString(),
      updatedAt: date.toISOString(),
    };

    try {
      const user = await prisma.user.create({ data: params });
      console.log('Success');

      return fromDBUserToUser(user);
    } catch (err) {
      console.log('Error: ', err);
      callback(null, event);
      return null;
    }
  } else {
    callback(null, event);
    return null;
  }
};
