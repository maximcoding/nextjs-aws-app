import { NestedStack } from 'aws-cdk-lib';
import { PolicyStatement, Policy } from 'aws-cdk-lib/aws-iam';
import { Construct } from 'constructs';
import { Region } from '../../../bin/env';

const CognitoManagementActions = ['cognito-idp:AdminAddUserToGroup'];

interface LambdaPoliciesProps {
  region: Region;
}

export default class LambdaPolicies extends NestedStack {
  readonly cognitoManagementPolicy: Policy;
  readonly stepFunctionExecutionPolicy: Policy;
  readonly accessSystemManagerPolicy: Policy;

  constructor(scope: Construct, id: string, props: LambdaPoliciesProps) {
    super(scope, id);

    const { region } = props;

    this.cognitoManagementPolicy = new Policy(this, 'CognitoManagementPolicy', {
      statements: [
        new PolicyStatement({
          actions: CognitoManagementActions,
          resources: ['arn:aws:cognito-idp:*'],
        }),
      ],
    });

    this.stepFunctionExecutionPolicy = new Policy(
      this,
      'StepFunctionExecutionPolicies',
      {
        statements: [
          new PolicyStatement({
            actions: ['states:StartExecution', 'states:StartSyncExecution'],
            resources: [`arn:aws:states:${region}:*:stateMachine:*`],
          }),
          new PolicyStatement({
            actions: ['states:DescribeExecution'],
            resources: [`arn:aws:states:${region}:*:execution:*`],
          }),
        ],
      }
    );

    this.accessSystemManagerPolicy = new Policy(this, 'AccessSystemManager', {
      statements: [
        new PolicyStatement({
          sid: 'GetParametersAndSecretsStore',
          actions: ['ssm:GetParameter', 'secretsmanager:GetSecretValue'],
          resources: ['*'],
        }),
      ],
    });
  }
}
