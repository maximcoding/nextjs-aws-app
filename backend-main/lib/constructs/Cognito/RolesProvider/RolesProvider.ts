import { Construct } from 'constructs';
import { Role, FederatedPrincipal, ManagedPolicy } from 'aws-cdk-lib/aws-iam';
import { CfnIdentityPool } from 'aws-cdk-lib/aws-cognito';

interface RolesProviderProps {
  identityPool: CfnIdentityPool;
}

interface Roles {
  anonymousRole: Role;
  usersRole: Role;
}

export default class RolesProvider extends Construct {
  public readonly roles: Roles;

  constructor(scope: Construct, id: string, props: RolesProviderProps) {
    super(scope, id);

    const anonymousCognitoGroupRole = new Role(this, 'anonymousGroupRole', {
      description: 'Default role for anonymous users',
      assumedBy: new FederatedPrincipal(
        'cognito-identity.amazonaws.com',
        {
          StringEquals: {
            'cognito-identity.amazonaws.com:aud': props.identityPool.ref,
          },
          'ForAnyValue:StringLike': {
            'cognito-identity.amazonaws.com:amr': 'unauthenticated',
          },
        },
        'sts:AssumeRoleWithWebIdentity'
      ),
      managedPolicies: [
        ManagedPolicy.fromAwsManagedPolicyName(
          'service-role/AWSLambdaBasicExecutionRole'
        ),
      ],
    });

    const userCognitoGroupRole = new Role(this, 'usersGroupRole', {
      description: 'Default role for authenticated users',
      assumedBy: new FederatedPrincipal(
        'cognito-identity.amazonaws.com',
        {
          StringEquals: {
            'cognito-identity.amazonaws.com:aud': props.identityPool.ref,
          },
          'ForAnyValue:StringLike': {
            'cognito-identity.amazonaws.com:amr': 'authenticated',
          },
        },
        'sts:AssumeRoleWithWebIdentity'
      ),
      managedPolicies: [
        ManagedPolicy.fromAwsManagedPolicyName(
          'service-role/AWSLambdaBasicExecutionRole'
        ),
      ],
    });

    this.roles = {
      anonymousRole: anonymousCognitoGroupRole,
      usersRole: userCognitoGroupRole,
    };
  }
}
