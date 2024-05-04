import { CsrpCode as DBCsrpCode } from '@utils/prisma';
import { CsrpCode, CsrpCodeData } from './validators';

export const fromDBCsrpCodeToCsrpCode = (dbCsrpCode: DBCsrpCode): CsrpCode => ({
  code: dbCsrpCode.id,
});

export const fromDBCsrpCodeToCsrpCodeData = (
  dbCsrpCode: DBCsrpCode
): CsrpCodeData => CsrpCodeData.parse(dbCsrpCode.payload);
