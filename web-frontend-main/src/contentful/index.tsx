import axios, { AxiosInstance, AxiosResponse } from 'axios';
import {Asset} from "contentful";

// const spaceId = process.env.NEXT_PUBLIC_CONTENTFUL_SPACE_ID;
// const accessToken = process.env.NEXT_PUBLIC_CONTENTFUL_ACCESS_KEY;

interface Entry {
  sys?: any;
  fields: {
    [key: string]: any;
  };
}

export interface EntryResponse {
  sys?: any;
  fields: {
    [key: string]: any;
  };
}

const client: AxiosInstance = axios.create({
  baseURL: `https://cdn.contentful.com/spaces/${process.env.NEXT_PUBLIC_CONTENTFUL_SPACE_ID}/`,
  headers: {
    Authorization: `Bearer ${process.env.NEXT_PUBLIC_CONTENTFUL_ACCESS_KEY}`,
  },
});

export interface AssetResponse {
  sys: {
    id: string;
  };
  fields: {
    file?: {
      url: string;
      details: {
        size: number;
        image?: {
          width: number;
          height: number;
        };
      };
      fileName: string;
      contentType: string;
    };
    [key: string]: any;
  };
}

interface Client {
  getEntry(id: string): Promise<EntryResponse | null>;
  getAsset(id: string): Promise<AssetResponse | null>;
  getEntriesByContentType(
    contentType: string,
    filter?: { field: string; value: string }
  ): Promise<EntryResponse[]>;
}

export const contentfulClient: Client = {
  async getEntry(id: string): Promise<EntryResponse | null> {
    try {
      const response: AxiosResponse<{
        sys: any;
        fields: Entry;
      }> = await client.get(`/entries/${id}`);
      const data: EntryResponse = {
        sys: response?.data?.sys,
        fields: response.data.fields,
      };
      return data;
    } catch (error) {
      console.error(error);
      return null;
    }
  },

  async getEntriesByContentType(
    contentType: string,
    filter?: { field: string; value: string }
  ): Promise<EntryResponse[]> {
    try {
      let url = `/entries?content_type=${contentType}`;
      if (filter) {
        url += `&fields.${filter.field}=${filter.value}`;
      }
      const response: AxiosResponse<{ items: Entry[] }> = await client.get(url);
      const data: EntryResponse[] = response.data.items.map((entry) => ({
        sys: entry.sys,
        fields: entry.fields,
      }));
      return data;
    } catch (error) {
      console.error(error);
      return [];
    }
  },
  async getAsset(id: string): Promise<AssetResponse | null> {
    try {
      const response: AxiosResponse<{ fields: Asset }> = await client.get(`/assets/${id}`);
      const data: AssetResponse = {
        sys: { id },
        fields: response.data.fields,
      };
      return data;
    } catch (error) {
      console.error(error);
      return null;
    }
  },
};

// if (!spaceId) {
//   throw new Error('Contentful space ID not defined');
// }
// if (!accessToken) {
//   throw new Error('Contentful access key not defined');
// }

// export const contentFullClient = createClient({
//   space: spaceId,
//   accessToken: accessToken,
// });
