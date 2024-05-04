import { PosStatus } from '.prisma/client';

export type GetPosDataInput = {
  storeId: string;
};

export type Pos = {
  type: string;
  accessToken?: string | null;
  merchantId?: string | null;
  status: PosStatus;
  locationId?: string | null;
  storeId: string;
};
