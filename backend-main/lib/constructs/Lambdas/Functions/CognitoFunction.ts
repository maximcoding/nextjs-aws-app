import { Policy } from 'aws-cdk-lib/aws-iam';
import {
  NodejsFunction,
  NodejsFunctionProps,
} from 'aws-cdk-lib/aws-lambda-nodejs';
import { Construct } from 'constructs';

interface CognitoFunctionProps extends NodejsFunctionProps {
  cognitoManagementPolicy: Policy;
}

export class CognitoFunction extends NodejsFunction {
  constructor(scope: Construct, id: string, props: CognitoFunctionProps) {
    super(scope, id, props);

    this.role?.attachInlinePolicy(props.cognitoManagementPolicy);
  }
}
