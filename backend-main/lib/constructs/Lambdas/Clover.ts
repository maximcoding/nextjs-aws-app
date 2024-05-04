import { Duration, NestedStack } from 'aws-cdk-lib';
import { ISecurityGroup, IVpc } from 'aws-cdk-lib/aws-ec2';
import { Policy } from 'aws-cdk-lib/aws-iam';
import { IFunction, ILayerVersion, Runtime } from 'aws-cdk-lib/aws-lambda';
import { Construct } from 'constructs';
import { CloverFunction } from './Functions/CloverFunction';
import { PrismaFunction } from './Functions/PrismaFunction';

interface CloverLambdasProps {
  vpc: IVpc;
  accessSystemManagerPolicy: Policy;
  cloverLayer: ILayerVersion;
  systemManagerLayer: ILayerVersion;
  prismaSecurityGroup: ISecurityGroup;
  defaultSecurityGroup: ISecurityGroup;
}

export default class CloverLambdas extends NestedStack {
  public readonly getToken: IFunction;
  public readonly getMerchant: IFunction;
  public readonly savePos: IFunction;
  public readonly getOrder: IFunction;
  public readonly getCustomer: IFunction;

  constructor(scope: Construct, id: string, props: CloverLambdasProps) {
    super(scope, id);
    const {
      vpc,
      accessSystemManagerPolicy,
      cloverLayer,
      systemManagerLayer,
      prismaSecurityGroup,
      defaultSecurityGroup,
    } = props;

    // Clover Functions

    this.getToken = new CloverFunction(this, 'getToken', {
      entry: './src/lambda/pos/clover/getToken/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      accessSystemManagerPolicy,
      systemManagerLayer,
      cloverLayer,
      outboundSecurityGroups: [defaultSecurityGroup],
    });

    this.getMerchant = new CloverFunction(this, 'getMerchant', {
      entry: './src/lambda/pos/clover/getMerchant/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      accessSystemManagerPolicy,
      systemManagerLayer,
      cloverLayer,
      outboundSecurityGroups: [defaultSecurityGroup],
    });

    this.getOrder = new CloverFunction(this, 'getOrder', {
      entry: './src/lambda/pos/clover/getOrder/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      accessSystemManagerPolicy,
      systemManagerLayer,
      cloverLayer,
      outboundSecurityGroups: [defaultSecurityGroup],
    });

    this.getCustomer = new CloverFunction(this, 'getCustomer', {
      entry: './src/lambda/pos/clover/getCustomer/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      accessSystemManagerPolicy,
      systemManagerLayer,
      cloverLayer,
      outboundSecurityGroups: [defaultSecurityGroup],
    });

    // Prisma Functions

    this.savePos = new PrismaFunction(this, 'savePos', {
      entry: './src/lambda/pos/clover/savePos/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      outboundSecurityGroups: [prismaSecurityGroup],
      systemManagerLayer,
      accessSystemManagerPolicy,
    });
  }
}
