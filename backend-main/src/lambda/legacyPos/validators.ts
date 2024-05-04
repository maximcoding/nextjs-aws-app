import { z } from 'zod';
import { PosIntegrationTokenStatus as DBPosIntegrationTokenStatus } from '@utils/prisma';

export const WithClientId = z.object({
  client_id: z.string().min(1),
});

export const WithClientSecret = WithClientId.extend({
  client_secret: z.string().min(1),
});

export const WithAccessToken = z.object({
  access_token: z.string().min(1),
});

export const WithIntegrationToken = z.object({
  integration_token: z.string().min(1),
});

export const IntegrationTokenSchema = z.object({
  id: z.string().min(1),
  token: z.string().min(1),
  status: z.nativeEnum(DBPosIntegrationTokenStatus),
  clientId: z.string().min(1),
  expiration: z.coerce.date(),
  greenInvoices: z.boolean(),
  groupId: z.string().nullable(),
  storeId: z.string().nullable(),
  tokenExchanged: z.boolean(),
});
export type IntegrationToken = z.infer<typeof IntegrationTokenSchema>;

export type GenerateIntegrationTokenQueryParams = z.infer<
  typeof WithClientSecret
>;

export const GetIntegrationTokenStatusQueryParamsSchema =
  WithClientSecret.merge(WithIntegrationToken);
export type GetIntegrationTokenStatusQueryParams = z.infer<
  typeof GetIntegrationTokenStatusQueryParamsSchema
>;

export const ConnectLegacyPosSchema = IntegrationTokenSchema.pick({
  token: true,
  clientId: true,
  greenInvoices: true,
  groupId: true,
  storeId: true,
})
  .partial({ groupId: true, storeId: true })
  .refine(
    (value) => value.groupId !== undefined || value.storeId !== undefined,
    { message: 'One of parameters required: groupId or storeId' }
  );
export type ConnectLegacyPosDto = z.infer<typeof ConnectLegacyPosSchema>;

export const CreateStoreSchema = z.object({
  clientId: z.string().min(1),
  clientSecret: z.string().min(1),
  integrationToken: z.string().min(1),
});
export type CreateStore = z.infer<typeof CreateStoreSchema>;

export const RefreshStoreTokenQueryParamsSchema = z
  .object({
    code: z.string().min(1),
    grant_type: z.enum(['refresh_token']),
  })
  .merge(WithClientSecret);
export type RefreshStoreTokenQueryParams = z.infer<
  typeof RefreshStoreTokenQueryParamsSchema
>;

export const CreateOrderQueryParamsSchema = WithAccessToken;
export type CreateOrderQueryParams = z.infer<
  typeof CreateOrderQueryParamsSchema
>;

export const CreateOrderSchema = z.object({
  orderId: z.string().min(1),
  orderPrice: z.string().min(1),
  orderCurrency: z.string().min(1),
  customerFirstName: z.string().optional(),
  customerLastName: z.string().optional(),
  customerPhoneNumber: z.string().optional(),
  customerEmail: z.string().optional(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date().optional(),
  orderDetails: z.object({}).passthrough().optional(),
});
export type CreateOrder = z.infer<typeof CreateOrderSchema>;

export const UpdateStoreDetailsQueryParamsSchema = WithAccessToken;
export type UpdateStoreDetailsQueryParams = z.infer<
  typeof UpdateStoreDetailsQueryParamsSchema
>;

export const UpdateStoreDetailsSchema = z.object({
  storeName: z.string().min(1),
  storeAddress: z.string().min(1),
  storeCity: z.string().optional(),
  storeState: z.string().optional(),
  storeCountryCode: z.string().min(1),
  storePostalCode: z.string().optional(),
  storePhoneNumber: z.string().optional(),
  storeCurrency: z.string().optional(),
});
export type UpdateStoreDetails = z.infer<typeof UpdateStoreDetailsSchema>;

export const GetStoreDetailsQueryParamsSchema = WithAccessToken;
export type GetStoreDetailsQueryParams = z.infer<
  typeof GetStoreDetailsQueryParamsSchema
>;

export const LegacyPosStoreDetailsSchema = z.object({
  greenInvoices: z.boolean(),
});
export type LegacyPosStoreDetails = z.infer<typeof LegacyPosStoreDetailsSchema>;

export const GetUploadCustomersUrlQueryParamsSchema = WithAccessToken;
export type GetUploadCustomersUrlQueryParams = z.infer<
  typeof GetUploadCustomersUrlQueryParamsSchema
>;
