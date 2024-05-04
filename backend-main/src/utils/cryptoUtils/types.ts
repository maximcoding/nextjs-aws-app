export type CryptoUtilsParams = {
  hmacSecret: string;
  facebookAppSecret: string;
};

export type CryptoUtils = {
  createHash: (key: string) => string;
  createFacebookHash: (payload: string) => string;
};
