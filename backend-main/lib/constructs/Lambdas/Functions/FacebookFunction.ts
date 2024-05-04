import { OutboundFunction, OutboundFunctionProps } from './OutboundFunction';
import { Construct } from 'constructs';
import { SecretValue } from 'aws-cdk-lib';

export type FacebookFunctionProps = OutboundFunctionProps;

export class FacebookFunction extends OutboundFunction {
  constructor(scope: Construct, id: string, props: OutboundFunctionProps) {
    const clientId =
      SecretValue.secretsManager('facebook-client-id').unsafeUnwrap();
    const clientSecret = SecretValue.secretsManager(
      'facebook-client-secret'
    ).unsafeUnwrap();

    const facebookMarketingToken = SecretValue.secretsManager(
      'facebook-marketing-token'
    ).unsafeUnwrap();

    const facebookMarketingId = SecretValue.secretsManager(
      'facebook-marketing-id'
    ).unsafeUnwrap();

    const facebookBusinessManagerId = SecretValue.secretsManager(
      'facebook-business-manager-id'
    ).unsafeUnwrap();

    const facebookAdminSystemUserToken = SecretValue.secretsManager(
      'facebook-admin-system-user-token'
    ).unsafeUnwrap();

    const facebookAdminSystemUserId = SecretValue.secretsManager(
      'facebook-admin-system-user-id'
    ).unsafeUnwrap();

    super(scope, id, {
      ...props,
      environment: {
        ...props.environment,
        FACEBOOK_APP_ID: clientId,
        FACEBOOK_APP_SECRET: clientSecret,
        FACEBOOK_MARKETING_TOKEN: facebookMarketingToken,
        FACEBOOK_MARKETING_ID: facebookMarketingId,
        FACEBOOK_API_VERSION: 'v15.0',
        FACEBOOK_BUSINESS_MANAGER_ID: facebookBusinessManagerId,
        FACEBOOK_ADMIN_SYSTEM_USER_TOKEN: facebookAdminSystemUserToken,
        FACEBOOK_ADMIN_SYSTEM_USER_ID: facebookAdminSystemUserId,
      },
    });
  }
}
