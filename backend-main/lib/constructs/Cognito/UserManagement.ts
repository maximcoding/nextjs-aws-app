import { Construct } from 'constructs';
import {
  AccountRecovery,
  UserPool,
  UserPoolClient,
  VerificationEmailStyle,
  CfnUserPoolGroup,
  CfnIdentityPool,
  CfnIdentityPoolRoleAttachment,
  StringAttribute,
} from 'aws-cdk-lib/aws-cognito';
import { ARecord, RecordTarget } from 'aws-cdk-lib/aws-route53';
import { UserPoolDomainTarget } from 'aws-cdk-lib/aws-route53-targets';
import { CfnOutput, RemovalPolicy } from 'aws-cdk-lib';
import { Stack } from 'aws-cdk-lib';

import FacebookIdentity from './IdentityProvider/FacebookIdentity';
import GoogleIdentity from './IdentityProvider/GoogleIdentity';
import RolesProvider from './RolesProvider/RolesProvider';
import { DomainsProvider } from '../MultistackProviders/DomainsProvider';

interface UserManagementProps {
  domainsProvider: DomainsProvider;
}

export default class UserManagement extends Construct {
  public readonly userPool: UserPool;
  public readonly userPoolClient: UserPoolClient;
  public readonly identityPool: CfnIdentityPool;
  public readonly cognitoDomain: string;

  constructor(scope: Construct, id: string, props: UserManagementProps) {
    super(scope, id);

    // User Pool
    this.userPool = new UserPool(this, 'UserPool', {
      userPoolName: 'rulrrUserPool',
      selfSignUpEnabled: true,
      standardAttributes: {
        email: { required: true, mutable: true },
        familyName: { required: true, mutable: true },
        givenName: { required: true, mutable: true },
        phoneNumber: { required: false, mutable: true },
      },
      customAttributes: {
        country_code: new StringAttribute({
          mutable: true,
        }),
        dialing_code: new StringAttribute({
          mutable: true,
        }),
      },
      passwordPolicy: {
        minLength: 8,
        requireSymbols: false,
        requireLowercase: true,
        requireDigits: true,
        requireUppercase: true,
      },
      autoVerify: {
        email: true,
      },
      userVerification: {
        emailStyle: VerificationEmailStyle.CODE,
      },
      accountRecovery: AccountRecovery.EMAIL_AND_PHONE_WITHOUT_MFA,
      signInCaseSensitive: false,
      signInAliases: { email: true, phone: true },
      // TODO to change on production
      removalPolicy: RemovalPolicy.DESTROY,
    });

    new FacebookIdentity(this, 'FacebookIdentity', {
      userPool: this.userPool,
    });

    new GoogleIdentity(this, 'GoogleIdentity', {
      userPool: this.userPool,
    });

    // UserPoolClient
    this.userPoolClient = new UserPoolClient(this, 'UserPoolClient', {
      userPool: this.userPool,
      oAuth: {
        callbackUrls: ['rulrr://SignIn', 'exp://127.0.0.1:19000/--/SignIn'],
      },
    });

    // Identity Pool
    this.identityPool = new CfnIdentityPool(this, 'IdentityPool', {
      allowUnauthenticatedIdentities: false,

      cognitoIdentityProviders: [
        {
          clientId: this.userPoolClient.userPoolClientId,
          providerName: this.userPool.userPoolProviderName,
        },
      ],
      openIdConnectProviderArns: [],
    });

    const { roles } = new RolesProvider(this, 'RolesProvider', {
      identityPool: this.identityPool,
    });

    new CfnIdentityPoolRoleAttachment(this, 'identityPoolRoleAttachment', {
      identityPoolId: this.identityPool.ref,
      roles: {
        authenticated: roles.usersRole.roleArn,
        unauthenticated: roles.anonymousRole.roleArn,
      },
      roleMappings: {
        mapping: {
          type: 'Token',
          ambiguousRoleResolution: 'AuthenticatedRole',
          identityProvider: `cognito-idp.${
            Stack.of(this).region
          }.amazonaws.com/${this.userPool.userPoolId}:${
            this.userPoolClient.userPoolClientId
          }`,
        },
      },
    });

    // User Pool Group
    new CfnUserPoolGroup(this, 'AdminsGroup', {
      groupName: 'admin',
      userPoolId: this.userPool.userPoolId,
    });

    new CfnUserPoolGroup(this, 'UsersGroup', {
      groupName: 'user',
      userPoolId: this.userPool.userPoolId,
    });

    const { authDomain, authCertificate, authHostedZone } =
      props.domainsProvider;

    if (authDomain && authCertificate && authHostedZone) {
      const userPoolDomain = this.userPool.addDomain('CustomDomain', {
        customDomain: {
          domainName: authDomain,
          certificate: authCertificate,
        },
      });

      new ARecord(this, 'CustomAliasRecord', {
        zone: authHostedZone,
        target: RecordTarget.fromAlias(
          new UserPoolDomainTarget(userPoolDomain)
        ),
        recordName: 'auth',
      });

      new CfnOutput(this, 'auth_url', {
        value: userPoolDomain.domainName,
      });
    }
  }
}
