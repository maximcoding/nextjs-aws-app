import { Duration, NestedStack } from 'aws-cdk-lib';
import { ISecurityGroup, IVpc } from 'aws-cdk-lib/aws-ec2';
import { Policy } from 'aws-cdk-lib/aws-iam';
import { IFunction, ILayerVersion, Runtime } from 'aws-cdk-lib/aws-lambda';
import { Construct } from 'constructs';
import { PrismaFunction } from './Functions/PrismaFunction';

interface CsrpLambdasProps {
  vpc: IVpc;
  prismaSecurityGroup: ISecurityGroup;
  systemManagerLayer: ILayerVersion;
  accessSystemManagerPolicy: Policy;
}

export default class CsrpLambdas extends NestedStack {
  public readonly createCsrpCode: IFunction;
  public readonly validateCsrpCode: IFunction;

  constructor(scope: Construct, id: string, props: CsrpLambdasProps) {
    super(scope, id);
    const {
      vpc,
      prismaSecurityGroup,
      systemManagerLayer,
      accessSystemManagerPolicy,
    } = props;

    this.createCsrpCode = new PrismaFunction(this, 'createCsrpCode', {
      entry: './src/lambda/csrp/createCsrpCode/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      outboundSecurityGroups: [prismaSecurityGroup],
      systemManagerLayer,
      accessSystemManagerPolicy,
    });

    this.validateCsrpCode = new PrismaFunction(this, 'validateCsrpCode', {
      entry: './src/lambda/csrp/validateCsrpCode/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      systemManagerLayer,
      accessSystemManagerPolicy,
      outboundSecurityGroups: [prismaSecurityGroup],
    });
  }
}
