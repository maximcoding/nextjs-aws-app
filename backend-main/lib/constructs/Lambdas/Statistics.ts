import { Duration, NestedStack } from 'aws-cdk-lib';
import { ISecurityGroup, IVpc } from 'aws-cdk-lib/aws-ec2';
import { IFunction, ILayerVersion, Runtime } from 'aws-cdk-lib/aws-lambda';
import { NodejsFunction } from 'aws-cdk-lib/aws-lambda-nodejs';
import { Construct } from 'constructs';
import { DatabasesProvider } from '../MultistackProviders/DatabasesProvider';
import { DynamoDBPermission } from '../Databases/DynamoDatabase';
import { DynamoDBFunction } from './Functions/DynamoDBFunction';
import { FacebookFunction } from './Functions/FacebookFunction';
import { PrismaFunction } from './Functions/PrismaFunction';
import { Policy } from 'aws-cdk-lib/aws-iam';
import { getPrismaFunctionConfig } from './utils';

interface StatisticsLambdasProps {
  vpc: IVpc;
  databasesProvider: DatabasesProvider;
  systemManagerLayer: ILayerVersion;
  accessSystemManagerPolicy: Policy;
  prismaSecurityGroup: ISecurityGroup;
  defaultSecurityGroup: ISecurityGroup;
}

export default class StatisticsLambdas extends NestedStack {
  public readonly fetchAudienceStatistics: IFunction;
  public readonly fetchSummaries: IFunction;
  public readonly getCommercialStatistics: IFunction;
  public readonly saveCampaignStatistics: IFunction;
  public readonly chooseStatisticsDate: IFunction;
  public readonly getGroupStatistics: IFunction;

  constructor(scope: Construct, id: string, props: StatisticsLambdasProps) {
    super(scope, id);
    const {
      vpc,
      systemManagerLayer,
      databasesProvider,
      accessSystemManagerPolicy,
      prismaSecurityGroup,
      defaultSecurityGroup,
    } = props;

    this.fetchAudienceStatistics = new FacebookFunction(
      scope,
      'fetchAudienceStatistics',
      {
        entry:
          './src/lambda/statistics/facebook/fetchAudienceStatistics/index.ts',
        memorySize: 256,
        timeout: Duration.seconds(30),
        runtime: Runtime.NODEJS_16_X,
        vpc,
        outboundSecurityGroups: [defaultSecurityGroup],
      }
    );

    this.fetchSummaries = new FacebookFunction(scope, 'fetchSummaries', {
      entry: './src/lambda/statistics/facebook/fetchSummaries/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(30),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      outboundSecurityGroups: [defaultSecurityGroup],
    });

    this.getCommercialStatistics = new PrismaFunction(
      scope,
      'getCommercialStatistics',
      {
        entry:
          './src/lambda/statistics/commerce/getCommercialStatistics/index.ts',
        memorySize: 256,
        timeout: Duration.seconds(30),
        runtime: Runtime.NODEJS_16_X,
        vpc,
        systemManagerLayer,
        accessSystemManagerPolicy,
        outboundSecurityGroups: [prismaSecurityGroup],
      }
    );

    this.saveCampaignStatistics = new DynamoDBFunction(
      scope,
      'saveCampaignStatistics',
      {
        entry: './src/lambda/statistics/common/saveCampaignStatistics/index.ts',
        memorySize: 256,
        timeout: Duration.seconds(15),
        runtime: Runtime.NODEJS_16_X,
        vpc,
        table: databasesProvider.campaignsStatisticsV3Table,
        permission: DynamoDBPermission.Write,
      }
    );

    this.chooseStatisticsDate = new NodejsFunction(
      scope,
      'chooseStatisticsDate',
      {
        entry: './src/lambda/statistics/common/chooseStatisticsDate/index.ts',
        memorySize: 256,
        timeout: Duration.seconds(15),
        runtime: Runtime.NODEJS_16_X,
        vpc,
      }
    );

    const prismaFunctionConfig = getPrismaFunctionConfig({ vpc });

    this.getGroupStatistics = new NodejsFunction(scope, 'getGroupStatistics', {
      ...prismaFunctionConfig,
      entry: './src/lambda/statistics/common/getGroupStatistics/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(30),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      securityGroups: [prismaSecurityGroup],
      layers: [systemManagerLayer],
      environment: {
        ...prismaFunctionConfig.environment,
        TABLE_NAME: databasesProvider.campaignsStatisticsV3Table.tableName,
      },
    });
    this.getGroupStatistics.role?.attachInlinePolicy(accessSystemManagerPolicy);
    databasesProvider.campaignsStatisticsV3Table.grantReadData(
      this.getGroupStatistics
    );
  }
}
