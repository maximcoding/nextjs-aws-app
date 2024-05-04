import { Construct } from 'constructs';
import { IVpc } from 'aws-cdk-lib/aws-ec2';
import {
  Cluster,
  Compatibility,
  ContainerDefinition,
  ContainerImage,
  LogDriver,
  Secret,
  TaskDefinition,
} from 'aws-cdk-lib/aws-ecs';
import {
  EcsFargateLaunchTarget,
  EcsRunTask,
} from 'aws-cdk-lib/aws-stepfunctions-tasks';
import { IntegrationPattern } from 'aws-cdk-lib/aws-stepfunctions';
import { LogGroup } from 'aws-cdk-lib/aws-logs';
import { ECSTaskFactoryProps } from './types';
import { Secret as ManagerSecret } from 'aws-cdk-lib/aws-secretsmanager';
import { DatabasesProvider } from '../MultistackProviders/DatabasesProvider';
import { S3BucketsProvider } from '../MultistackProviders/S3BucketsProvider';
import { prepareDatabaseUrl } from '../../../src/utils/prisma';

interface ECSProps {
  vpc: IVpc;
  databasesProvider: DatabasesProvider;
  s3BucketsProvider: S3BucketsProvider;
  region: string;
}

export class ECS extends Construct {
  private readonly cluster: Cluster;
  private readonly taskDefinition: TaskDefinition;
  private readonly processLegacyPosCustomersTaskDefinition: TaskDefinition;

  private readonly getCloverDataContainerDefinition: ContainerDefinition;
  private readonly processLegacyPosCustomersContainerDefinition: ContainerDefinition;

  public readonly getCloverDataTaskFactory: (
    props: ECSTaskFactoryProps
  ) => EcsRunTask;
  public readonly processLegacyPosCustomersTaskFactory: (
    props: ECSTaskFactoryProps
  ) => EcsRunTask;

  constructor(scope: Construct, id: string, props: ECSProps) {
    super(scope, id);

    const { vpc, databasesProvider, s3BucketsProvider, region } = props;

    this.cluster = new Cluster(this, 'FargateCluster', { vpc });

    this.taskDefinition = new TaskDefinition(this, 'TaskDefinition2', {
      memoryMiB: '512',
      cpu: '256',
      compatibility: Compatibility.FARGATE,
    });

    const cloverCredentialsSecret = ManagerSecret.fromSecretNameV2(
      this,
      'CloverCredentialsSecret',
      'CloverCredentials'
    );

    // ECS doesn't provide AWS_SESSION_TOKEN which is required by SSM Provider to work
    const mongoClusterCredentials = ManagerSecret.fromSecretNameV2(
      this,
      'MongoDBClusterCredentialsSecret',
      'MongoDBClusterCredentials'
    );
    const mongoUsername = mongoClusterCredentials
      .secretValueFromJson('username')
      .unsafeUnwrap()
      .toString();
    const mongoPassword = mongoClusterCredentials
      .secretValueFromJson('password')
      .unsafeUnwrap()
      .toString();
    const mongoHost = mongoClusterCredentials
      .secretValueFromJson('host')
      .unsafeUnwrap()
      .toString();
    const mongoCollectionName = mongoClusterCredentials
      .secretValueFromJson('collectionName')
      .unsafeUnwrap()
      .toString();

    const mongoDatabaseUrl = prepareDatabaseUrl({
      username: mongoUsername,
      password: mongoPassword,
      host: mongoHost,
      collectionName: mongoCollectionName,
    });

    const dynamoDBConsumerPosDataTable = databasesProvider.consumerPosDataTable;
    dynamoDBConsumerPosDataTable.grantWriteData(this.taskDefinition.taskRole);
    const dynamoDBOrderPosDataTable = databasesProvider.orderPosDataTable;
    dynamoDBOrderPosDataTable.grantWriteData(this.taskDefinition.taskRole);

    this.getCloverDataContainerDefinition = this.taskDefinition.addContainer(
      'GetCloverDataContainer',
      {
        image: ContainerImage.fromAsset('containersDist/getCloverData'),
        memoryLimitMiB: 256,
        logging: LogDriver.awsLogs({
          logGroup: new LogGroup(this, 'GetCloverDataContainerGroup'),
          streamPrefix: 'getCloverData',
        }),
        environment: {
          DYNAMO_DB_CONSUMER_POS_TABLE:
            databasesProvider.consumerPosDataTable.tableName,
          DYNAMO_DN_ORDER_POS_TABLE:
            databasesProvider.orderPosDataTable.tableName,
          DATABASE_URL: mongoDatabaseUrl,
        },
        secrets: {
          CLOVER_APP_ID: Secret.fromSecretsManager(
            cloverCredentialsSecret,
            'appId'
          ),
          CLOVER_APP_SECRET: Secret.fromSecretsManager(
            cloverCredentialsSecret,
            'appSecret'
          ),
          CLOVER_ENV: Secret.fromSecretsManager(cloverCredentialsSecret, 'env'),
        },
      }
    );

    this.getCloverDataTaskFactory = (props) =>
      new EcsRunTask(this, props.id, {
        integrationPattern: IntegrationPattern.REQUEST_RESPONSE,
        cluster: this.cluster,
        taskDefinition: this.taskDefinition,
        launchTarget: new EcsFargateLaunchTarget(),
        resultPath: props.resultPath,
        containerOverrides: [
          {
            containerDefinition: this.getCloverDataContainerDefinition,
            environment: props.environmentOverrides,
          },
        ],
      });

    this.processLegacyPosCustomersTaskDefinition = new TaskDefinition(
      this,
      'ProcessLegacyPosCustomersTaskDefinition',
      {
        memoryMiB: '512',
        cpu: '256',
        compatibility: Compatibility.FARGATE,
      }
    );

    dynamoDBConsumerPosDataTable.grantWriteData(
      this.processLegacyPosCustomersTaskDefinition.taskRole
    );
    dynamoDBOrderPosDataTable.grantWriteData(
      this.processLegacyPosCustomersTaskDefinition.taskRole
    );

    const legacyPosBucket = s3BucketsProvider.legacyPosBucket;

    legacyPosBucket.grantRead(
      this.processLegacyPosCustomersTaskDefinition.taskRole
    );
    legacyPosBucket.grantDelete(
      this.processLegacyPosCustomersTaskDefinition.taskRole
    );

    this.processLegacyPosCustomersContainerDefinition =
      this.processLegacyPosCustomersTaskDefinition.addContainer(
        'ProcessLegacyPosCustomersContainer',
        {
          image: ContainerImage.fromAsset(
            'containersDist/processLegacyPosCustomers'
          ),
          memoryLimitMiB: 256,
          logging: LogDriver.awsLogs({
            logGroup: new LogGroup(
              this,
              'ProcessLegacyPosCustomersContainerGroup'
            ),
            streamPrefix: 'legacyPos',
          }),
          environment: {
            DYNAMO_DB_CONSUMER_POS_TABLE:
              databasesProvider.consumerPosDataTable.tableName,
            DYNAMO_DN_ORDER_POS_TABLE:
              databasesProvider.orderPosDataTable.tableName,
            BUCKET_REGION: region,
            BUCKET_NAME: legacyPosBucket.bucketName,
            DATABASE_URL: mongoDatabaseUrl,
          },
        }
      );

    this.processLegacyPosCustomersTaskFactory = (props) =>
      new EcsRunTask(this, props.id, {
        integrationPattern: IntegrationPattern.REQUEST_RESPONSE,
        cluster: this.cluster,
        taskDefinition: this.processLegacyPosCustomersTaskDefinition,
        launchTarget: new EcsFargateLaunchTarget(),
        resultPath: props.resultPath,
        containerOverrides: [
          {
            containerDefinition:
              this.processLegacyPosCustomersContainerDefinition,
            environment: props.environmentOverrides,
          },
        ],
      });
  }
}

export default ECS;
