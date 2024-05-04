import { Duration, NestedStack } from 'aws-cdk-lib';
import { ISecurityGroup, IVpc } from 'aws-cdk-lib/aws-ec2';
import { Policy } from 'aws-cdk-lib/aws-iam';
import { IFunction, ILayerVersion, Runtime } from 'aws-cdk-lib/aws-lambda';
import { Construct } from 'constructs';
import { PrismaFunction } from './Functions/PrismaFunction';

interface StoreLambdasProps {
  vpc: IVpc;
  systemManagerLayer: ILayerVersion;
  accessSystemManagerPolicy: Policy;
  prismaSecurityGroup: ISecurityGroup;
}

export default class StoreLambdas extends NestedStack {
  public readonly manualAddStore: IFunction;
  public readonly getStoreByLocation: IFunction;
  public readonly getStore: IFunction;
  public readonly getStoresBy: IFunction;
  public readonly createStore: IFunction;
  public readonly getStoreBy: IFunction;
  public readonly deleteStore: IFunction;

  constructor(scope: Construct, id: string, props: StoreLambdasProps) {
    super(scope, id);
    const {
      vpc,
      systemManagerLayer,
      accessSystemManagerPolicy,
      prismaSecurityGroup,
    } = props;

    this.manualAddStore = new PrismaFunction(this, 'manualAddStore', {
      entry: './src/lambda/store/manualAddStore/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      systemManagerLayer,
      accessSystemManagerPolicy,
      outboundSecurityGroups: [prismaSecurityGroup],
    });

    this.getStoreByLocation = new PrismaFunction(this, 'getStoreByLocation', {
      entry: './src/lambda/store/getStoreByLocation/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      systemManagerLayer,
      accessSystemManagerPolicy,
      outboundSecurityGroups: [prismaSecurityGroup],
    });

    this.getStore = new PrismaFunction(this, 'getStore', {
      entry: './src/lambda/store/getStore/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      systemManagerLayer,
      accessSystemManagerPolicy,
      outboundSecurityGroups: [prismaSecurityGroup],
    });

    this.getStoresBy = new PrismaFunction(this, 'getStoresBy', {
      entry: './src/lambda/store/getStoresBy/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      systemManagerLayer,
      accessSystemManagerPolicy,
      outboundSecurityGroups: [prismaSecurityGroup],
    });

    this.createStore = new PrismaFunction(this, 'createStore', {
      entry: './src/lambda/store/createStore/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      systemManagerLayer,
      accessSystemManagerPolicy,
      outboundSecurityGroups: [prismaSecurityGroup],
    });

    this.getStoreBy = new PrismaFunction(this, 'getStoreBy', {
      entry: './src/lambda/store/getStoreBy/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      systemManagerLayer,
      accessSystemManagerPolicy,
      outboundSecurityGroups: [prismaSecurityGroup],
    });

    this.deleteStore = new PrismaFunction(this, 'deleteStore', {
      entry: './src/lambda/store/deleteStore/index.ts',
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
