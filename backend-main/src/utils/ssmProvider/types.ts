export type ParameterResponse = {
  Parameter: {
    ARN: string;
    DataType: string;
    LastModifiedDate: Date;
    Name: string;
    Selector: string | null;
    SourceResult: string | null;
    Type: string;
    Value: string;
    Version: 1;
  };
};

export type SecretsResponse = {
  ARN: string;
  CreatedDate: Date;
  Name: string;
  SecretBinary: string;
  SecretString: string;
  VersionId: string;
  VersionStages: string;
  ResultMetadata: unknown;
};
