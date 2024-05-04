import { Fn } from 'aws-cdk-lib';
import { ITable, Table } from 'aws-cdk-lib/aws-dynamodb';
import { Construct } from 'constructs';
import DatabasesStack from '../../stacks/Databases';

/**
 * This class is used to import databases to the current stack.
 * It tries to retrieve StackOutputs of DatabaseStack and serves it to other resources
 */
export class DatabasesProvider extends Construct {
  public readonly consumerPosDataTable: ITable;
  public readonly orderPosDataTable: ITable;
  public readonly campaignsStatisticsV3Table: ITable;

  constructor(scope: Construct, id: string) {
    super(scope, id);
    this.consumerPosDataTable = Table.fromTableArn(
      this,
      'ConsumerPosDataTable',
      Fn.importValue(DatabasesStack.consumerPosDataTableArnOutput)
    );

    this.orderPosDataTable = Table.fromTableArn(
      this,
      'OrderPosDataTable',
      Fn.importValue(DatabasesStack.orderPosDataTableArnOutput)
    );

    this.campaignsStatisticsV3Table = Table.fromTableArn(
      this,
      'CampaignsStatisticsTableV3',
      Fn.importValue(DatabasesStack.campaignsStatisticsV3TableArnOutput)
    );
  }
}
