import { z } from 'zod';

export interface MapsServiceParams {
  apiKey: string;
}

export type LatLng = {
  lat: number;
  lng: number;
};

export interface MapsClient {
  getAddressLatLng: (address: string) => Promise<LatLng | void>;
}

export const MapsApiKey = z.string().min(1);
export type MapsApiKey = z.infer<typeof MapsApiKey>;
