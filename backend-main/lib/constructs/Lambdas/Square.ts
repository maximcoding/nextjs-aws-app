import { Duration, NestedStack } from 'aws-cdk-lib';
import { ISecurityGroup, IVpc } from 'aws-cdk-lib/aws-ec2';
import { Policy } from 'aws-cdk-lib/aws-iam';
import { IFunction, ILayerVersion, Runtime } from 'aws-cdk-lib/aws-lambda';
import { Construct } from 'constructs';
import { PrismaFunction } from './Functions/PrismaFunction';
import { SquareFunction } from './Functions/SquareFunction';

interface SquareLambdasProps {
  vpc: IVpc;
  prismaSecurityGroup: ISecurityGroup;
  defaultSecurityGroup: ISecurityGroup;
  restApiUrl: string;
  systemManagerLayer: ILayerVersion;
  accessSystemManagerPolicy: Policy;
}

export default class SquareLambdas extends NestedStack {
  public readonly getSquareToken: IFunction;
  public readonly getSquareMerchant: IFunction;
  public readonly getStores: IFunction;
  public readonly savePos: IFunction;
  public readonly getLocations: IFunction;
  public readonly getCustomers: IFunction;
  public readonly getCustomer: IFunction;
  public readonly getOrders: IFunction;
  public readonly getOrder: IFunction;
  public readonly getLocation: IFunction;
  public readonly refreshSquareToken: IFunction;

  constructor(scope: Construct, id: string, props: SquareLambdasProps) {
    super(scope, id);
    const {
      vpc,
      prismaSecurityGroup,
      defaultSecurityGroup,
      restApiUrl,
      systemManagerLayer,
      accessSystemManagerPolicy,
    } = props;

    this.getSquareToken = new SquareFunction(this, 'getSquareToken', {
      entry: './src/lambda/pos/square/getToken/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      restApiUrl,
      accessSystemManagerPolicy,
      systemManagerLayer,
      outboundSecurityGroups: [defaultSecurityGroup],
    });

    this.getSquareMerchant = new SquareFunction(this, 'getSquareMerchant', {
      entry: './src/lambda/pos/square/getMerchant/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      restApiUrl,
      accessSystemManagerPolicy,
      systemManagerLayer,
      outboundSecurityGroups: [defaultSecurityGroup],
    });

    this.getStores = new PrismaFunction(this, 'getStores', {
      entry: './src/lambda/store/getStores/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      outboundSecurityGroups: [prismaSecurityGroup],
      vpc,
      systemManagerLayer,
      accessSystemManagerPolicy,
    });

    this.savePos = new PrismaFunction(this, 'savePOS', {
      entry: './src/lambda/pos/square/saveSquarePOS/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      outboundSecurityGroups: [prismaSecurityGroup],
      vpc,
      systemManagerLayer,
      accessSystemManagerPolicy,
    });

    this.getLocations = new SquareFunction(this, 'getLocations', {
      entry: './src/lambda/pos/square/getLocations/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      restApiUrl,
      accessSystemManagerPolicy,
      systemManagerLayer,
      outboundSecurityGroups: [defaultSecurityGroup],
    });

    this.getCustomer = new SquareFunction(this, 'getSquareCustomer', {
      entry: './src/lambda/pos/square/getSquareCustomer/index.ts',
      memorySize: 256,
      timeout: Duration.minutes(1),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      restApiUrl,
      accessSystemManagerPolicy,
      systemManagerLayer,
      outboundSecurityGroups: [defaultSecurityGroup],
    });

    this.getCustomers = new SquareFunction(this, 'getSquareCustomers', {
      entry: './src/lambda/pos/square/getSquareCustomers/index.ts',
      memorySize: 256,
      timeout: Duration.minutes(1),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      restApiUrl,
      accessSystemManagerPolicy,
      systemManagerLayer,
      outboundSecurityGroups: [defaultSecurityGroup],
    });

    this.getOrder = new SquareFunction(this, 'getSquareOrder', {
      entry: './src/lambda/pos/square/getSquareOrder/index.ts',
      memorySize: 256,
      timeout: Duration.minutes(1),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      restApiUrl,
      accessSystemManagerPolicy,
      systemManagerLayer,
      outboundSecurityGroups: [defaultSecurityGroup],
    });

    this.getOrders = new SquareFunction(this, 'getSquareOrders', {
      entry: './src/lambda/pos/square/getSquareOrders/index.ts',
      memorySize: 256,
      timeout: Duration.minutes(1),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      restApiUrl,
      accessSystemManagerPolicy,
      systemManagerLayer,
      outboundSecurityGroups: [defaultSecurityGroup],
    });

    this.getLocation = new SquareFunction(this, 'getLocation', {
      entry: './src/lambda/pos/square/getLocation/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      restApiUrl,
      accessSystemManagerPolicy,
      systemManagerLayer,
      outboundSecurityGroups: [defaultSecurityGroup],
    });

    this.refreshSquareToken = new SquareFunction(this, 'refreshSquareToken', {
      entry: './src/lambda/pos/square/refreshToken/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      restApiUrl,
      accessSystemManagerPolicy,
      systemManagerLayer,
      outboundSecurityGroups: [defaultSecurityGroup],
    });
  }
}
