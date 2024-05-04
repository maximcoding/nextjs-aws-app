import { CfnOutput, Stack, StackProps } from 'aws-cdk-lib';
import { Construct } from 'constructs';
import { DynamoDatabase } from '../constructs/Databases/DynamoDatabase';

type DatabasesStackProps = StackProps & {
  isDev: boolean;
};

export default class DatabasesStack extends Stack {
  static consumerPosDataTableArnOutput = 'ConsumerPosDataTableArn';
  static orderPosDataTableArnOutput = 'OrderPodDataTableArn';
  static campaignsStatisticsV3TableArnOutput = 'CampaignsStatisticsV3TableArn';

  private readonly dynamoDatabase: DynamoDatabase;

  constructor(scope: Construct, id: string, props: DatabasesStackProps) {
    super(scope, id, props);

    this.dynamoDatabase = new DynamoDatabase(this, 'DynamoDatabase', {
      isDev: props.isDev,
    });

    new CfnOutput(this, 'ConsumerPosDataTableOutput', {
      exportName: DatabasesStack.consumerPosDataTableArnOutput,
      value: this.dynamoDatabase.consumerPosDataTable.tableArn,
    });

    new CfnOutput(this, 'OrderPosDataTableOutput', {
      exportName: DatabasesStack.orderPosDataTableArnOutput,
      value: this.dynamoDatabase.orderPosDataTable.tableArn,
    });

    new CfnOutput(this, 'CampaignStatisticsV3TableOutput', {
      exportName: DatabasesStack.campaignsStatisticsV3TableArnOutput,
      value: this.dynamoDatabase.campaignsStatisticsTableV3.tableArn,
    });
  }
}
