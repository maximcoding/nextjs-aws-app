import { Duration, NestedStack } from 'aws-cdk-lib';
import { ISecurityGroup, IVpc } from 'aws-cdk-lib/aws-ec2';
import { IFunction, ILayerVersion, Runtime } from 'aws-cdk-lib/aws-lambda';
import { NodejsFunction } from 'aws-cdk-lib/aws-lambda-nodejs';
import { Construct } from 'constructs';
import { DatabasesProvider } from '../MultistackProviders/DatabasesProvider';
import { DynamoDBPermission } from '../Databases/DynamoDatabase';
import { DynamoDBFunction } from './Functions/DynamoDBFunction';
import { PrismaFunction } from './Functions/PrismaFunction';
import { Policy } from 'aws-cdk-lib/aws-iam';

interface OrderLambdasProps {
  vpc: IVpc;
  databasesProvider: DatabasesProvider;
  systemManagerLayer: ILayerVersion;
  accessSystemManagerPolicy: Policy;
  prismaSecurityGroup: ISecurityGroup;
}

export default class OrderLambdas extends NestedStack {
  public readonly createOrder: IFunction;
  public readonly createOrders: IFunction;
  public readonly saveOrderPosData: IFunction;
  public readonly saveOrdersPosData: IFunction;
  public readonly extendCreateOrdersWithId: IFunction;
  public readonly getOrderBy: IFunction;
  public readonly updateOrder: IFunction;

  constructor(scope: Construct, id: string, props: OrderLambdasProps) {
    super(scope, id);
    const {
      vpc,
      databasesProvider,
      systemManagerLayer,
      accessSystemManagerPolicy,
      prismaSecurityGroup,
    } = props;

    this.createOrders = new PrismaFunction(scope, 'createOrders', {
      entry: './src/lambda/order/createOrders/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      systemManagerLayer,
      accessSystemManagerPolicy,
      outboundSecurityGroups: [prismaSecurityGroup],
    });

    this.createOrder = new PrismaFunction(scope, 'createOrder', {
      entry: './src/lambda/order/createOrder/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      systemManagerLayer,
      accessSystemManagerPolicy,
      outboundSecurityGroups: [prismaSecurityGroup],
    });

    this.saveOrderPosData = new DynamoDBFunction(scope, 'saveOrderPosData', {
      entry: './src/lambda/order/saveOrderPosData/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      table: databasesProvider.orderPosDataTable,
      permission: DynamoDBPermission.Write,
    });

    this.saveOrdersPosData = new DynamoDBFunction(scope, 'saveOrdersPosData', {
      entry: './src/lambda/order/saveOrdersPosData/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      table: databasesProvider.orderPosDataTable,
      permission: DynamoDBPermission.Write,
    });

    this.extendCreateOrdersWithId = new NodejsFunction(
      scope,
      'extendCreateOrdersWithId',
      {
        entry: './src/lambda/order/extendCreateOrdersWithId/index.ts',
        memorySize: 256,
        timeout: Duration.seconds(15),
        runtime: Runtime.NODEJS_16_X,
      }
    );

    this.getOrderBy = new PrismaFunction(scope, 'getOrderBy', {
      entry: './src/lambda/order/getOrderBy/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      systemManagerLayer,
      accessSystemManagerPolicy,
      outboundSecurityGroups: [prismaSecurityGroup],
    });

    this.updateOrder = new PrismaFunction(scope, 'updateOrder', {
      entry: './src/lambda/order/updateOrder/index.ts',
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
