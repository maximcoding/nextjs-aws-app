import { Construct } from 'constructs';
import {
  UserPoolIdentityProviderFacebook,
  UserPool,
  ProviderAttribute,
} from 'aws-cdk-lib/aws-cognito';
import { SecretValue } from 'aws-cdk-lib';

interface FacebookIdentityProps {
  userPool: UserPool;
}

export default class FacebookIdentity extends Construct {
  public readonly identityProvider: UserPoolIdentityProviderFacebook;

  constructor(scope: Construct, id: string, props: FacebookIdentityProps) {
    super(scope, id);

    this.identityProvider = new UserPoolIdentityProviderFacebook(
      this,
      'FacebookIdentityProvider',
      {
        clientId:
          SecretValue.secretsManager('facebook-client-id').unsafeUnwrap(),
        clientSecret: SecretValue.secretsManager(
          'facebook-client-secret'
        ).unsafeUnwrap(),
        userPool: props.userPool,
        apiVersion: 'v14.0',
        attributeMapping: {
          email: ProviderAttribute.FACEBOOK_EMAIL,
          familyName: ProviderAttribute.FACEBOOK_LAST_NAME,
          givenName: ProviderAttribute.FACEBOOK_FIRST_NAME,
        },
        scopes: ['public_profile', 'email'],
      }
    );
  }
}
