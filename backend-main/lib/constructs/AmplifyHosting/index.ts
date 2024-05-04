import { Construct } from 'constructs';
import {
  App,
  BasicAuth,
  GitHubSourceCodeProvider,
  RedirectStatus,
} from '@aws-cdk/aws-amplify-alpha';
import { SecretValue } from 'aws-cdk-lib';
import { BuildSpec } from 'aws-cdk-lib/aws-codebuild';
import { CfnApp } from 'aws-cdk-lib/aws-amplify';

interface AmplifyHostingProps {
  region: string;
  cognitoIdentityPoolId: string;
  cognitoRegion: string;
  userPoolsId: string;
  userPoolsWebClientId: string;
  appsyncGraphqlEndpoint: string;
  branch: string;
  domain: string;
  isDev: boolean;
  assetsBucketDomain: string;
}

export class AmplifyHosting extends Construct {
  public readonly authFrontendApp: App;

  constructor(scope: Construct, id: string, props: AmplifyHostingProps) {
    super(scope, id);

    this.authFrontendApp = new App(this, 'AuthFrontend', {
      appName: 'Rulrr Auth',
      sourceCodeProvider: new GitHubSourceCodeProvider({
        owner: 'rulrr',
        repository: 'auth-frontend',
        oauthToken: SecretValue.secretsManager('GithubToken'),
      }),
      autoBranchDeletion: true,
      customRules: [
        {
          source: '/<*>',
          target: '/index.html',
          status: RedirectStatus.NOT_FOUND_REWRITE,
        },
      ],
      buildSpec: BuildSpec.fromObjectToYaml({
        version: 1,
        frontend: {
          phases: {
            preBuild: {
              commands: ['yarn'],
            },
            build: {
              commands: ['yarn run build'],
            },
          },
          artifacts: {
            baseDirectory: '.next',
            files: ['**/*'],
          },
          cache: {
            paths: ['node_modules/**/*'],
          },
        },
      }),
      environmentVariables: {
        NEXT_PUBLIC_AWS_PROJECT_REGION: props.region,
        NEXT_PUBLIC_AWS_COGNITO_IDENTITY_POOL_ID: props.cognitoIdentityPoolId,
        NEXT_PUBLIC_AWS_COGNITO_REGION: props.cognitoRegion,
        NEXT_PUBLIC_AWS_USER_POOLS_ID: props.userPoolsId,
        NEXT_PUBLIC_AWS_USER_POOLS_WEB_CLIENT_ID: props.userPoolsWebClientId,
        NEXT_PUBLIC_AWS_APPSYNC_GRAPHQL_ENDPOINT: props.appsyncGraphqlEndpoint,
        NEXT_PUBLIC_AWS_APPSYNC_REGION: props.region,
        NEXT_PUBLIC_AWS_ASSETS_BUCKET_DOMAIN: props.assetsBucketDomain,
      },
    });

    const branchAuth = props.isDev
      ? { basicAuth: BasicAuth.fromGeneratedPassword('authFrontendUser') }
      : {};

    const authFrontendBranch = this.authFrontendApp.addBranch(props.branch, {
      ...branchAuth,
    });

    const authFrontendDomain = this.authFrontendApp.addDomain(props.domain);

    authFrontendDomain.mapRoot(authFrontendBranch);

    //Drop down to L1 to allow new NextJS architecture
    const cfnAuthFrontendApp = this.authFrontendApp.node.defaultChild as CfnApp;
    cfnAuthFrontendApp.platform = 'WEB_COMPUTE';
  }
}
