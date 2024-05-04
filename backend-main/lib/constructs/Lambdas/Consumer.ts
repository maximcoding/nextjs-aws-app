import { Duration, NestedStack } from 'aws-cdk-lib';
import { ISecurityGroup, IVpc } from 'aws-cdk-lib/aws-ec2';
import { Policy } from 'aws-cdk-lib/aws-iam';
import { IFunction, ILayerVersion, Runtime } from 'aws-cdk-lib/aws-lambda';
import { NodejsFunction } from 'aws-cdk-lib/aws-lambda-nodejs';
import { Construct } from 'constructs';
import { DynamoDBPermission } from '../Databases/DynamoDatabase';
import { DatabasesProvider } from '../MultistackProviders/DatabasesProvider';
import { DynamoDBFunction } from './Functions/DynamoDBFunction';
import { PrismaFunction } from './Functions/PrismaFunction';

interface CustomerLambdasProps {
  vpc: IVpc;
  prismaSecurityGroup: ISecurityGroup;
  databasesProvider: DatabasesProvider;
  systemManagerLayer: ILayerVersion;
  accessSystemManagerPolicy: Policy;
}

export default class ConsumersLambdas extends NestedStack {
  public readonly createConsumers: IFunction;
  public readonly createConsumer: IFunction;
  public readonly getConsumersBy: IFunction;
  public readonly saveConsumerPosData: IFunction;
  public readonly saveConsumersPosData: IFunction;
  public readonly extendCreateConsumersWithId: IFunction;
  public readonly getNewConsumersForStore: IFunction;

  constructor(scope: Construct, id: string, props: CustomerLambdasProps) {
    super(scope, id);
    const {
      vpc,
      prismaSecurityGroup,
      databasesProvider,
      systemManagerLayer,
      accessSystemManagerPolicy,
    } = props;

    this.createConsumers = new PrismaFunction(scope, 'createConsumers', {
      entry: './src/lambda/consumer/createConsumers/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(30),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      outboundSecurityGroups: [prismaSecurityGroup],
      systemManagerLayer,
      accessSystemManagerPolicy,
    });

    this.createConsumer = new PrismaFunction(scope, 'createConsumer', {
      entry: './src/lambda/consumer/createConsumer/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(30),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      outboundSecurityGroups: [prismaSecurityGroup],
      systemManagerLayer,
      accessSystemManagerPolicy,
    });

    this.getConsumersBy = new PrismaFunction(scope, 'getConsumersBy', {
      entry: './src/lambda/consumer/getConsumersBy/index.ts',
      memorySize: 256,
      timeout: Duration.minutes(2),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      outboundSecurityGroups: [prismaSecurityGroup],
      systemManagerLayer,
      accessSystemManagerPolicy,
    });

    this.saveConsumerPosData = new DynamoDBFunction(
      scope,
      'SaveConsumerPosData',
      {
        entry: './src/lambda/consumer/saveConsumerPosData/index.ts',
        memorySize: 256,
        timeout: Duration.seconds(30),
        runtime: Runtime.NODEJS_16_X,
        vpc,
        table: databasesProvider.consumerPosDataTable,
        permission: DynamoDBPermission.Write,
      }
    );

    this.saveConsumersPosData = new DynamoDBFunction(
      scope,
      'SaveConsumersPosData',
      {
        entry: './src/lambda/consumer/saveConsumersPosData/index.ts',
        memorySize: 256,
        timeout: Duration.seconds(30),
        runtime: Runtime.NODEJS_16_X,
        vpc,
        table: databasesProvider.consumerPosDataTable,
        permission: DynamoDBPermission.Write,
      }
    );

    this.extendCreateConsumersWithId = new NodejsFunction(
      scope,
      'extendCreateConsumersWithId',
      {
        entry: './src/lambda/consumer/extendCreateConsumersWithId/index.ts',
        memorySize: 256,
        timeout: Duration.seconds(15),
        runtime: Runtime.NODEJS_16_X,
      }
    );

    this.getNewConsumersForStore = new PrismaFunction(
      scope,
      'getNewConsumersForStore',
      {
        entry: './src/lambda/consumer/getNewConsumersForStore/index.ts',
        memorySize: 256,
        timeout: Duration.minutes(2),
        runtime: Runtime.NODEJS_16_X,
        vpc,
        outboundSecurityGroups: [prismaSecurityGroup],
        systemManagerLayer,
        accessSystemManagerPolicy,
      }
    );
  }
}
