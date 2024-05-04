import { Duration, NestedStack } from 'aws-cdk-lib';
import { ISecurityGroup, IVpc } from 'aws-cdk-lib/aws-ec2';
import { Policy } from 'aws-cdk-lib/aws-iam';
import { IFunction, ILayerVersion, Runtime } from 'aws-cdk-lib/aws-lambda';
import { Construct } from 'constructs';
import { PrismaFunction } from './Functions/PrismaFunction';

interface GroupLambdasProps {
  vpc: IVpc;
  prismaSecurityGroup: ISecurityGroup;
  systemManagerLayer: ILayerVersion;
  accessSystemManagerPolicy: Policy;
}

export default class GroupLambdas extends NestedStack {
  public readonly createGroup: IFunction;
  public readonly getGroup: IFunction;
  public readonly getGroupSocials: IFunction;
  public readonly updateGroup: IFunction;
  public readonly deleteGroup: IFunction;
  public readonly getGroupsBy: IFunction;

  constructor(scope: Construct, id: string, props: GroupLambdasProps) {
    super(scope, id);
    const {
      vpc,
      prismaSecurityGroup,
      systemManagerLayer,
      accessSystemManagerPolicy,
    } = props;

    this.createGroup = new PrismaFunction(this, 'createGroup', {
      entry: './src/lambda/group/createGroup/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      outboundSecurityGroups: [prismaSecurityGroup],
      systemManagerLayer,
      accessSystemManagerPolicy,
    });

    this.getGroup = new PrismaFunction(this, 'getGroup', {
      entry: './src/lambda/group/getGroup/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      outboundSecurityGroups: [prismaSecurityGroup],
      systemManagerLayer,
      accessSystemManagerPolicy,
    });

    this.getGroupSocials = new PrismaFunction(this, 'getGroupSocials', {
      entry: './src/lambda/group/getGroupSocials/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      outboundSecurityGroups: [prismaSecurityGroup],
      systemManagerLayer,
      accessSystemManagerPolicy,
    });

    this.updateGroup = new PrismaFunction(this, 'updateGroup', {
      entry: './src/lambda/group/updateGroup/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      outboundSecurityGroups: [prismaSecurityGroup],
      systemManagerLayer,
      accessSystemManagerPolicy,
    });

    this.deleteGroup = new PrismaFunction(this, 'deleteGroup', {
      entry: './src/lambda/group/deleteGroup/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      outboundSecurityGroups: [prismaSecurityGroup],
      systemManagerLayer,
      accessSystemManagerPolicy,
    });

    this.getGroupsBy = new PrismaFunction(this, 'getGroupsBy', {
      entry: './src/lambda/group/getGroupsBy/index.ts',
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
