export interface FacebookAdapter {
  connectFacebook: () => Promise<{
    accessToken: string;
    userId: string;
  } | void>;
  connectInstagram: () => Promise<{
    accessToken: string;
    userId: string;
  } | void>;
}

export type SinglePageContent = {
  id?: string;
  remoteId: string;
  description: string;
  imageURL: string;
  source: string;
  createTime: string;
};
