import { ISecurityGroup, IVpc } from 'aws-cdk-lib/aws-ec2';
import { Policy } from 'aws-cdk-lib/aws-iam';
import { IFunction, ILayerVersion, Runtime } from 'aws-cdk-lib/aws-lambda';
import { Construct } from 'constructs';
import { Duration, NestedStack } from 'aws-cdk-lib';
import { IBucket } from 'aws-cdk-lib/aws-s3';
import {
  NodejsFunction,
  NodejsFunctionProps,
} from 'aws-cdk-lib/aws-lambda-nodejs';
import { PrismaFunction } from './Functions/PrismaFunction';
import { DatabasesProvider } from '../MultistackProviders/DatabasesProvider';

interface LegacyPosLambdasProps {
  vpc: IVpc;
  accessSystemManagerPolicy: Policy;
  systemManagerLayer: ILayerVersion;
  region: string;
  legacyPosBucket: IBucket;
  posConfigurationBucket: IBucket;
  cryptoLayer: ILayerVersion;
  prismaSecurityGroup: ISecurityGroup;
  databasesProvider: DatabasesProvider;
}

class LegacyPosLambdas extends NestedStack {
  public readonly createOrder: IFunction;
  public readonly updateStoreDetails: IFunction;
  public readonly getUploadCustomersUrl: IFunction;
  public readonly generateIntegrationToken: IFunction;
  public readonly getIntegrationTokenStatus: IFunction;
  public readonly connectLegacyPos: IFunction;
  public readonly createStore: IFunction;
  public readonly refreshStoreToken: IFunction;
  public readonly getStoreDetails: IFunction;

  constructor(scope: Construct, id: string, props: LegacyPosLambdasProps) {
    super(scope, id);

    const {
      vpc,
      accessSystemManagerPolicy,
      systemManagerLayer,
      region,
      legacyPosBucket,
      posConfigurationBucket,
      cryptoLayer,
      prismaSecurityGroup,
      databasesProvider,
    } = props;

    this.updateStoreDetails = new PrismaFunction(this, 'updateStoreDetails', {
      entry: './src/lambda/legacyPos/updateStoreDetails/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(20),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      accessSystemManagerPolicy,
      systemManagerLayer,
      outboundSecurityGroups: [prismaSecurityGroup],
    });

    this.getStoreDetails = new PrismaFunction(this, 'getStoreDetails', {
      entry: './src/lambda/legacyPos/getStoreDetails/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(20),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      accessSystemManagerPolicy,
      systemManagerLayer,
      outboundSecurityGroups: [prismaSecurityGroup],
    });

    this.connectLegacyPos = new PrismaFunction(this, 'connectLegacyPos', {
      entry: './src/lambda/legacyPos/connectLegacyPos/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(20),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      accessSystemManagerPolicy,
      systemManagerLayer,
      outboundSecurityGroups: [prismaSecurityGroup],
    });

    // TODO: Rethink and refactor lambda functions to handle access to multiple resources in single lambda
    const commonConfig: NodejsFunctionProps = {
      memorySize: 256,
      runtime: Runtime.NODEJS_16_X,
      vpc,
      vpcSubnets: vpc.selectSubnets({
        subnets: vpc.privateSubnets,
      }),
      // needed to connect to db
      allowAllOutbound: true,
      securityGroups: [prismaSecurityGroup],
      layers: [systemManagerLayer],
      environment: {
        ENV: process.env.ENV === 'PROD_WEST_1' ? 'PROD' : 'DEV',
        BUCKET_REGION: region,
        BUCKET_NAME: posConfigurationBucket.bucketName,
      },
      bundling: {
        commandHooks: {
          beforeInstall: () => [],
          beforeBundling: () => [],
          afterBundling: (i, o) => [
            // Copy prisma schema and engine to Lambda code asset
            // the directory must be located at the same directory as your Lambda code
            `cp -r ${i}/src/utils/prisma/schema.prisma ${o}`,
            `cp ${i}/node_modules/prisma/libquery_engine-rhel-openssl-1.0.x.so.node ${o}`,
          ],
        },
      },
    };

    this.generateIntegrationToken = new NodejsFunction(
      this,
      'generateIntegrationToken',
      {
        ...commonConfig,
        entry: './src/lambda/legacyPos/generateIntegrationToken/index.ts',
        timeout: Duration.seconds(30),
        layers: [...(commonConfig.layers || []), cryptoLayer],
        bundling: {
          ...commonConfig.bundling,
          externalModules: ['/opt/nodejs/cryptoUtils'],
        },
      }
    );

    posConfigurationBucket.grantRead(this.generateIntegrationToken);
    this.generateIntegrationToken.role?.attachInlinePolicy(
      accessSystemManagerPolicy
    );

    this.getIntegrationTokenStatus = new NodejsFunction(
      this,
      'getIntegrationTokenStatus',
      {
        ...commonConfig,
        entry: './src/lambda/legacyPos/getIntegrationTokenStatus/index.ts',
        timeout: Duration.seconds(30),
      }
    );

    posConfigurationBucket.grantRead(this.getIntegrationTokenStatus);
    this.getIntegrationTokenStatus.role?.attachInlinePolicy(
      accessSystemManagerPolicy
    );

    this.createStore = new NodejsFunction(this, 'createStore', {
      ...commonConfig,
      entry: './src/lambda/legacyPos/createStore/index.ts',
      timeout: Duration.seconds(30),
      layers: [...(commonConfig.layers || []), cryptoLayer],
      bundling: {
        ...commonConfig.bundling,
        externalModules: ['/opt/nodejs/cryptoUtils'],
      },
    });

    posConfigurationBucket.grantRead(this.createStore);
    this.createStore.role?.attachInlinePolicy(accessSystemManagerPolicy);

    this.refreshStoreToken = new NodejsFunction(this, 'refreshStoreToken', {
      ...commonConfig,
      entry: './src/lambda/legacyPos/refreshStoreToken/index.ts',
      timeout: Duration.seconds(30),
      layers: [...(commonConfig.layers || []), cryptoLayer],
      bundling: {
        ...commonConfig.bundling,
        externalModules: ['/opt/nodejs/cryptoUtils'],
      },
    });

    posConfigurationBucket.grantRead(this.refreshStoreToken);
    this.refreshStoreToken.role?.attachInlinePolicy(accessSystemManagerPolicy);

    this.createOrder = new NodejsFunction(this, 'createOrder', {
      ...commonConfig,
      entry: './src/lambda/legacyPos/createOrder/index.ts',
      timeout: Duration.seconds(30),
      environment: {
        ...commonConfig.environment,
        CONSUMER_TABLE_NAME: databasesProvider.consumerPosDataTable.tableName,
        ORDER_TABLE_NAME: databasesProvider.orderPosDataTable.tableName,
      },
    });

    this.createOrder.role?.attachInlinePolicy(accessSystemManagerPolicy);
    databasesProvider.consumerPosDataTable.grantWriteData(this.createOrder);
    databasesProvider.orderPosDataTable.grantWriteData(this.createOrder);

    this.getUploadCustomersUrl = new NodejsFunction(
      this,
      'getUploadCustomersUrl',
      {
        ...commonConfig,
        entry: './src/lambda/legacyPos/getUploadCustomersUrl/index.ts',
        timeout: Duration.seconds(20),
        environment: {
          ...commonConfig.environment,
          BUCKET_NAME: legacyPosBucket.bucketName,
        },
      }
    );
    legacyPosBucket.grantWrite(this.getUploadCustomersUrl);
    this.getUploadCustomersUrl.role?.attachInlinePolicy(
      accessSystemManagerPolicy
    );
  }
}

export default LegacyPosLambdas;
