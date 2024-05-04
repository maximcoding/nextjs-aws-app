export type GraphQLEvent<TArguments> = {
  arguments: TArguments;
  identity: {
    claims: {
      sub: string;
    };
  };
};

export type Paginated<T> = {
  elements: T[];
  limit?: number;
  cursor?: string | boolean;
};
