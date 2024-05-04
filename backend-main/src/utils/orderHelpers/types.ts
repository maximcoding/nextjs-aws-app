import { OrderConversion } from '@utils/prisma';

export type RelatedConsumer = {
  consumerId: string;
  consumerRemoteId?: string;
  posType?: string;
};

export type CreateOrder = {
  remoteId?: string | null;
  storeId: string;
  posType: string;
  posData: Record<string, unknown>;
  price: string;
  currency: string;
  conversion?: OrderConversion;
  createTime: Date;
};

export type CreateOrderWithConsumer = CreateOrder & {
  consumerRemoteId?: string | null;
};

export type CreateOrderWithId = CreateOrderWithConsumer & {
  id: string;
  consumerId?: string;
};

export type Order = {
  id: string;
  remoteId?: string | null;
  storeId: string;
  consumerId?: string | null;
  posType: string;
  price: string;
  conversion: OrderConversion;
  createTime: Date;
  createdAt?: Date | null;
};
