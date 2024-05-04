import {
  NodejsFunction,
  NodejsFunctionProps,
} from 'aws-cdk-lib/aws-lambda-nodejs';
import { Construct } from 'constructs';
import { ISecurityGroup, IVpc } from 'aws-cdk-lib/aws-ec2';

export type OutboundFunctionProps = NodejsFunctionProps & {
  outboundSecurityGroups: ISecurityGroup[];
  vpc: IVpc;
};

export class OutboundFunction extends NodejsFunction {
  constructor(scope: Construct, id: string, props: OutboundFunctionProps) {
    super(scope, id, {
      ...props,
      allowAllOutbound: true,
      vpc: props.vpc,
      securityGroups: [
        ...(props.securityGroups || []),
        ...props.outboundSecurityGroups,
      ],
    });
  }
}
