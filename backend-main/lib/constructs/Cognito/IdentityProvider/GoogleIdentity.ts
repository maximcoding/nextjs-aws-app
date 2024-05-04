import { Construct } from 'constructs';
import { OpenIdConnectProvider } from 'aws-cdk-lib/aws-iam';
import {
  UserPool,
  UserPoolIdentityProviderGoogle,
  ProviderAttribute,
} from 'aws-cdk-lib/aws-cognito';
import { SecretValue } from 'aws-cdk-lib';

interface OpenIdIdentityProps {
  userPool: UserPool;
}

export default class GoogleIdentity extends Construct {
  public readonly provider: OpenIdConnectProvider;
  public readonly identityProvider: UserPoolIdentityProviderGoogle;

  constructor(scope: Construct, id: string, props: OpenIdIdentityProps) {
    super(scope, id);

    this.identityProvider = new UserPoolIdentityProviderGoogle(
      this,
      'GoogleIdentityProvider',
      {
        clientId: SecretValue.secretsManager('google-client-id').unsafeUnwrap(),
        clientSecret: SecretValue.secretsManager(
          'google-client-secret'
        ).unsafeUnwrap(),
        userPool: props.userPool,
        attributeMapping: {
          email: ProviderAttribute.GOOGLE_EMAIL,
          familyName: ProviderAttribute.GOOGLE_FAMILY_NAME,
          givenName: ProviderAttribute.GOOGLE_GIVEN_NAME,
        },
        scopes: ['profile', 'email', 'openid'],
      }
    );
  }
}
