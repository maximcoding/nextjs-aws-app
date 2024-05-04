export interface GraphQLError {
  data: null;
  errors: Array<{
    message: string;
  }>;
}

export default class ApiError extends Error {
  public readonly causes: string[];

  constructor(message: string, graphQlError: GraphQLError | unknown) {
    super(message);
    const projectedGraphQlError = graphQlError as GraphQLError;
    if (projectedGraphQlError.errors?.length) {
      this.causes = projectedGraphQlError.errors.map(({ message: causeMessage }) => causeMessage);
    } else {
      this.causes = [];
    }
  }
}
