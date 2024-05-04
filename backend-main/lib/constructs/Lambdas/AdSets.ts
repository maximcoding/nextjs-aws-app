import { Duration, NestedStack } from 'aws-cdk-lib';
import { ISecurityGroup, IVpc } from 'aws-cdk-lib/aws-ec2';
import { Policy } from 'aws-cdk-lib/aws-iam';
import { IFunction, ILayerVersion, Runtime } from 'aws-cdk-lib/aws-lambda';
import { Construct } from 'constructs';
import { PrismaFunction } from './Functions/PrismaFunction';

interface AdSetLambdasProps {
  vpc: IVpc;
  systemManagerLayer: ILayerVersion;
  accessSystemManagerPolicy: Policy;
  prismaSecurityGroup: ISecurityGroup;
}

export default class AdSetLambdas extends NestedStack {
  public readonly saveAdSets: IFunction;
  public readonly updateAds: IFunction;

  constructor(scope: Construct, id: string, props: AdSetLambdasProps) {
    super(scope, id);
    const {
      vpc,
      systemManagerLayer,
      accessSystemManagerPolicy,
      prismaSecurityGroup,
    } = props;

    this.saveAdSets = new PrismaFunction(this, 'saveAdSets', {
      entry: './src/lambda/adSet/saveAdSets/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(20),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      systemManagerLayer,
      accessSystemManagerPolicy,
      outboundSecurityGroups: [prismaSecurityGroup],
    });

    this.updateAds = new PrismaFunction(this, 'updateAds', {
      entry: './src/lambda/adSet/updateAds/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(20),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      systemManagerLayer,
      accessSystemManagerPolicy,
      outboundSecurityGroups: [prismaSecurityGroup],
    });
  }
}
