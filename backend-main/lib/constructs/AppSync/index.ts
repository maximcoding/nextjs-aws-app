import { Construct } from 'constructs';
import { UserPool, UserPoolClient } from 'aws-cdk-lib/aws-cognito';

import GraphQLApi from './GraphQLApi';
import GraphQLEndpoints from './GraphQLEndpoints';
import Lambdas from '../../stacks/App/Lambdas';
import { ISecurityGroup, IVpc } from 'aws-cdk-lib/aws-ec2';
import StatesStack from '../../stacks/App/States';
import LambdaPolicies from '../Lambdas/LambdaPolicies';
import { DomainsProvider } from '../MultistackProviders/DomainsProvider';

interface AppSyncProps {
  userPool: UserPool;
  userPoolClient: UserPoolClient;
  domainsProvider: DomainsProvider;
  lambdas: Lambdas;
  lambdaPolicies: LambdaPolicies;
  states: StatesStack;
  vpc: IVpc;
  defaultSecurityGroup: ISecurityGroup;
}

export default class AppSync {
  readonly graphQlApi: GraphQLApi;
  readonly graphQlEndpoints: GraphQLEndpoints;

  constructor(scope: Construct, props: AppSyncProps) {
    const {
      userPool,
      userPoolClient,
      domainsProvider,
      lambdas,
      states,
      vpc,
      lambdaPolicies,
      defaultSecurityGroup,
    } = props;

    this.graphQlApi = new GraphQLApi(scope, 'GraphQlApi', {
      userPool,
      userPoolClient,
      domainsProvider,
    });

    this.graphQlEndpoints = new GraphQLEndpoints(scope, 'GraphQlEnpoints', {
      graphqlApi: this.graphQlApi,
      userPool,
      userLambdas: lambdas.userLambdas,
      socialLambdas: lambdas.socialLambdas,
      groupLambdas: lambdas.groupLambdas,
      campaignLambdas: lambdas.campaignLambdas,
      csrpLambdas: lambdas.csrpLambdas,
      posLambdas: lambdas.posLambdas,
      squareLambdas: lambdas.squareLambdas,
      storeLambdas: lambdas.storeLambdas,
      stripeLambdas: lambdas.stripeLambdas,
      lambdaPolicies: lambdaPolicies,
      stateLambdas: states,
      legacyPosLambdas: lambdas.legacyPosLambdas,
      lambdaLayers: lambdas.lambdaLayers,
      telemetryLambdas: lambdas.telemetryLambdas,
      statisticsLambdas: lambdas.statisticsLambdas,
      vpc,
      defaultSecurityGroup,
    });
  }
}
