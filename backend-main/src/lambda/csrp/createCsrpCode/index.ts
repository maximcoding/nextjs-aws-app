import { Context, Callback } from 'aws-lambda';
import { getClient, PrismaClient } from '@utils/prisma';
import { GraphQLEvent } from '../../types';
import { CreateCsrpCode, CsrpCode } from '../validators';
import { fromDBCsrpCodeToCsrpCode } from '../mappers';

export const handler = async (
  event: GraphQLEvent<CreateCsrpCode>,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<CsrpCode | void> => {
  console.log(event, context);

  try {
    const { groupId, storeId } = CreateCsrpCode.parse(event.arguments);

    const prisma = await getClient(prismaClient);

    const user = await prisma.user.findFirst({
      where: {
        cognitoId: event.identity.claims.sub,
      },
      select: {
        id: true,
      },
    });

    if (!user) {
      throw new Error('User not found');
    }

    const createdCode = await prisma.csrpCode.create({
      data: {
        userId: user.id,
        payload: {
          groupId,
          storeId: storeId,
        },
      },
    });

    return fromDBCsrpCodeToCsrpCode(createdCode);
  } catch (err) {
    console.log('Failed to create CSRP code: ', err.message);
    callback(err, event);
  }
};
