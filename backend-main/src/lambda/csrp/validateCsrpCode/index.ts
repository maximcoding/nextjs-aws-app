import { Context, Callback } from 'aws-lambda';
import { getClient, PrismaClient } from '@utils/prisma';
import { CsrpCodeData, ValidateCsrpCode } from '../validators';
import { fromDBCsrpCodeToCsrpCodeData } from '../mappers';

export const handler = async (
  event:
    | {
        arguments?: ValidateCsrpCode;
      }
    | undefined,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient
): Promise<CsrpCodeData | void> => {
  console.log(event, context);

  try {
    const { csrpCode } = ValidateCsrpCode.parse(event?.arguments);

    const prisma = await getClient(prismaClient);

    const code = await prisma.csrpCode.findUnique({
      where: {
        id: csrpCode,
      },
    });

    if (!code || !code.payload) {
      throw new Error('CSRP Code not found');
    }

    await prisma.csrpCode.delete({
      where: {
        id: csrpCode,
      },
    });

    return fromDBCsrpCodeToCsrpCodeData(code);
  } catch (err) {
    console.log('Failed to validate CSRP code: ', err.message);
    callback(err, event);
  }
};
