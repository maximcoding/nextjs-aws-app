export type Address = {
  addressLine?: string | null;
  city?: string | null;
  state?: string | null;
  postalCode?: string | null;
  country?: string | null;
  timeZone?: string | null;
};

export type CreateConsumer = {
  phoneNumber?: string;
  email?: string;
  posType?: string;
  posData: unknown;
  remoteId?: string | null;
  firstName?: string;
  lastName?: string;
  importData?: Array<{
    posType: string;
    remoteId: string;
  }>;
};

export type CreateConsumerWithAddress = CreateConsumer & {
  lastPurchaseAddress?: Address;
};

export type CreateConsumerWithId = CreateConsumer & { id: string };

export type Consumer = {
  id: string;
  phoneNumber?: string | null;
  email?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  unspecified: boolean;
  pastValues?: Array<{
    phoneNumber?: string | null;
    email?: string | null;
    firstName?: string | null;
    lastName?: string | null;
    lastPurchaseAddress?: Address | null;
  }>;
  lastPurchaseAddress?: Address | null;
  importData?: Array<{
    remoteId: string;
    posType: string;
  }>;
};
