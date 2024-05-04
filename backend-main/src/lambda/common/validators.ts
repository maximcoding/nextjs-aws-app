import { z } from 'zod';

export const GetAddressLatLng = z.object({
  addressLine: z.string().optional().nullable(),
  city: z.string().optional().nullable(),
  state: z.string().optional().nullable(),
  country: z.string().optional().nullable(),
});
export type GetAddressLatLng = z.infer<typeof GetAddressLatLng>;
