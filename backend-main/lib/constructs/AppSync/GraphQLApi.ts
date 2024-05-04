import { readFileSync } from 'fs';
import { join } from 'path';
import { Construct } from 'constructs';
import { UserPool, UserPoolClient } from 'aws-cdk-lib/aws-cognito';
import {
  CfnDataSource,
  CfnGraphQLApi,
  CfnGraphQLSchema,
  CfnResolver,
  CfnApiKey,
} from 'aws-cdk-lib/aws-appsync';
import { IFunction } from 'aws-cdk-lib/aws-lambda';
import {
  Effect,
  PolicyStatement,
  Role,
  ServicePrincipal,
} from 'aws-cdk-lib/aws-iam';

import { DomainsProvider } from '../MultistackProviders/DomainsProvider';

export interface ApiProps {
  userPool: UserPool;
  userPoolClient: UserPoolClient;
  domainsProvider: DomainsProvider;
}

export default class GraphQLApi extends Construct {
  public readonly api: CfnGraphQLApi;
  public readonly apiKey: CfnApiKey;
  private readonly lambdaServiceRole: Role;

  constructor(scope: Construct, id: string, props: ApiProps) {
    super(scope, id);

    const { userPool } = props;

    const schemaDefinition = readFileSync(
      join(__dirname, '..', '..', '..', 'graphql', 'schema.graphql')
    ).toString();

    // const graphqlDomainName = new CfnDomainName(this, 'GraphqlDomainName', {
    //   certificateArn: graphQlDomain.certificate.certificateArn,
    //   domainName: graphQlDomain.domain,
    // });

    this.api = new CfnGraphQLApi(this, 'GraphqlApi', {
      authenticationType: 'API_KEY',
      name: 'rulrr-graphql-api',
      additionalAuthenticationProviders: [
        {
          authenticationType: 'AMAZON_COGNITO_USER_POOLS',
          userPoolConfig: {
            userPoolId: userPool.userPoolId,
            awsRegion: userPool.stack.region,
          },
        },
      ],
    });

    new CfnGraphQLSchema(this, 'GraphqlSchema', {
      apiId: this.api.attrApiId,
      definition: schemaDefinition,
    });

    this.apiKey = new CfnApiKey(this, 'GraphQlApiKey', {
      apiId: this.api.attrApiId,
    });

    this.lambdaServiceRole = new Role(this, 'GraphQLLambdaRole', {
      assumedBy: new ServicePrincipal('appsync.amazonaws.com'),
    });

    const lambdaServicePolicyStatement = new PolicyStatement({
      actions: ['lambda:*'],
      effect: Effect.ALLOW,
    });

    lambdaServicePolicyStatement.addAllResources();

    this.lambdaServiceRole.addToPolicy(lambdaServicePolicyStatement);

    // const domainAssoc = new CfnDomainNameApiAssociation(
    //   this,
    //   'GraphQlDomainNameApiAssociation',
    //   {
    //     apiId: this.api.attrApiId,
    //     domainName: graphqlDomainName.attrDomainName,
    //   }
    // );
    // domainAssoc.addDependsOn(graphqlDomainName);
  }

  addLambdaAsResolver(props: {
    lambda: IFunction;
    name: string;
    typeName: string;
    fieldName: string;
  }) {
    const dataSource = new CfnDataSource(this, `DataSource${props.name}`, {
      apiId: this.api.attrApiId,
      name: `DataSource${props.name}`,
      type: 'AWS_LAMBDA',
      lambdaConfig: {
        lambdaFunctionArn: props.lambda.functionArn,
      },
      serviceRoleArn: this.lambdaServiceRole.roleArn,
    });

    new CfnResolver(this, props.name, {
      apiId: this.api.attrApiId,
      typeName: props.typeName,
      fieldName: props.fieldName,
      dataSourceName: dataSource.attrName,
    });
  }
}
