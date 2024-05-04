import { CfnOutput, Stack, StackProps } from 'aws-cdk-lib';
import { Construct } from 'constructs';
import UserManagement from '../../constructs/Cognito/UserManagement';
import AppSync from '../../constructs/AppSync';
import ApiGateway from '../../constructs/ApiGateway';
import { Config } from '../../../bin/env';
import { EventBridge } from '../../constructs/EventBridge';
import { SystemsManager } from '../../constructs/SystemsManager';
import LambdasStack from './Lambdas';
import StatesStack from './States';
import PoliciesStack from './Policies';
import { AmplifyHosting } from '../../constructs/AmplifyHosting';
import ECSStack from './ECS';
import { DatabasesProvider } from '../../constructs/MultistackProviders/DatabasesProvider';
import VpcProvider from '../../constructs/MultistackProviders/VpcProvider';
import { DomainsProvider } from '../../constructs/MultistackProviders/DomainsProvider';
import { S3BucketsProvider } from '../../constructs/MultistackProviders/S3BucketsProvider';
import S3Notifications from '../../constructs/S3Notifications';

type AppStackProps = StackProps & {
  config: Config;
  isDev: boolean;
};

export default class AppStack extends Stack {
  constructor(scope: Construct, id: string, props: AppStackProps) {
    super(scope, id, props);

    const { isDev, config } = props;

    const domainsProvider = new DomainsProvider(this, 'DomainsProvider', {
      isDev,
    });

    const policies = new PoliciesStack(this, 'Policies', {
      region: config.region,
    });

    const databasesProvider = new DatabasesProvider(this, 'DatabasesProvider');

    const s3BucketsProvider = new S3BucketsProvider(this, 'S3BucketsProvider');

    const vpcProvider = new VpcProvider(this, 'VpcProvider');

    const lambdas = new LambdasStack(this, 'Lambdas', {
      vpcProvider: vpcProvider,
      databasesProvider,
      restApiUrl: domainsProvider.restApiDomain,
      region: config.region,
      lambdaPolicies: policies.lambdaPolicies,
      s3BucketsProvider,
    });

    const ecs = new ECSStack(this, 'ECS', {
      vpc: vpcProvider.mainVpc,
      databasesProvider,
      s3BucketsProvider,
      region: config.region,
    });

    const states = new StatesStack(this, 'States', {
      vpc: vpcProvider.mainVpc,
      lambdas,
      lambdaPolicies: policies.lambdaPolicies,
      ecsTasks: ecs.ecsTasks,
      defaultSecurityGroup: vpcProvider.defaultAllOutboundSecurityGroup,
      cryptoLayer: lambdas.lambdaLayers.cryptoLayer,
    });

    const { userPool, userPoolClient, identityPool } = new UserManagement(
      this,
      'UserManagement',
      {
        domainsProvider,
      }
    );

    new SystemsManager(this);

    const appSync = new AppSync(this, {
      userPool,
      userPoolClient,
      domainsProvider,
      lambdas,
      states,
      vpc: vpcProvider.mainVpc,
      lambdaPolicies: policies.lambdaPolicies,
      defaultSecurityGroup: vpcProvider.defaultAllOutboundSecurityGroup,
    });

    const apiGateway = new ApiGateway(this, {
      domainsProvider,
      lambdas,
      isDev,
      states,
      vpc: vpcProvider.mainVpc,
      lambdaPolicies: policies.lambdaPolicies,
      defaultSecurityGroup: vpcProvider.defaultAllOutboundSecurityGroup,
    });

    new EventBridge(this, 'EventBridge', {
      stateLambdas: states,
    });

    const amplifyHosting = new AmplifyHosting(this, 'AmplifyHosting', {
      region: this.region,
      cognitoIdentityPoolId: identityPool.ref,
      cognitoRegion: this.region,
      userPoolsId: userPool.userPoolId,
      userPoolsWebClientId: userPoolClient.userPoolClientId,
      appsyncGraphqlEndpoint: appSync.graphQlApi.api.attrGraphQlUrl,
      branch: isDev ? 'develop' : 'main',
      domain: domainsProvider.authFrontendDomain,
      isDev,
      assetsBucketDomain:
        s3BucketsProvider.posImagesBucket.bucketRegionalDomainName,
    });

    new S3Notifications(this, 'S3Notifications', {
      s3BucketsProvider,
      ecsTasks: ecs.ecsTasks,
      lambdaPolicies: policies.lambdaPolicies,
      defaultSecurityGroup: vpcProvider.defaultAllOutboundSecurityGroup,
      lambdaLayers: lambdas.lambdaLayers,
      vpc: vpcProvider.mainVpc,
    });

    // Output

    new CfnOutput(this, 'aws_project_region', { value: this.region });
    new CfnOutput(this, 'aws_cognito_region', { value: this.region });
    new CfnOutput(this, 'aws_user_pools_id', { value: userPool.userPoolId });
    new CfnOutput(this, 'aws_user_pools_web_client_id', {
      value: userPoolClient.userPoolClientId,
    });
    new CfnOutput(this, 'aws_cognito_identity_pool_id', {
      value: identityPool.ref,
    });
    new CfnOutput(this, 'aws_appsync_graphqlEndpoint', {
      value: appSync.graphQlApi.api.attrGraphQlUrl,
    });
    new CfnOutput(this, 'aws_appsync_authenticationType', { value: 'API_KEY' });
    new CfnOutput(this, 'aws_appsync_apiKey', {
      value: appSync.graphQlApi.apiKey.attrApiKey || '',
    });
    new CfnOutput(this, 'graphql_endpoint', {
      value: `${config.domain}/graphql`,
    });

    new CfnOutput(this, 'rest_endpoint', {
      value: apiGateway.restApi.api.url,
    });

    new CfnOutput(this, 'amplify_auth_frontend_app_id', {
      value: amplifyHosting.authFrontendApp.appId,
    });
  }
}
