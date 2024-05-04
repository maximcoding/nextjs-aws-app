import { RemovalPolicy } from 'aws-cdk-lib';
import {
  AttributeType,
  BillingMode,
  Table as DynamoTable,
} from 'aws-cdk-lib/aws-dynamodb';
import { Construct } from 'constructs';

interface DynamoDatabaseProps {
  isDev: boolean;
}

export enum DynamoDBPermission {
  Read = 'Read',
  Write = 'Write',
}

export class DynamoDatabase extends Construct {
  public readonly orderPosDataTable: DynamoTable;
  public readonly consumerPosDataTable: DynamoTable;
  public readonly campaignsStatisticsTableV3: DynamoTable;

  constructor(scope: Construct, id: string, { isDev }: DynamoDatabaseProps) {
    super(scope, id);

    const removalPolicy = isDev ? RemovalPolicy.DESTROY : RemovalPolicy.RETAIN;
    this.consumerPosDataTable = new DynamoTable(scope, 'ConsumerPosData', {
      partitionKey: {
        name: 'consumerId',
        type: AttributeType.STRING,
      },
      sortKey: {
        name: 'createdAt',
        type: AttributeType.STRING,
      },
      tableName: 'ConsumerPosDataV2',
      // to review
      billingMode: BillingMode.PAY_PER_REQUEST,
      removalPolicy,
    });

    this.orderPosDataTable = new DynamoTable(scope, 'OrderPosData', {
      partitionKey: {
        name: 'orderId',
        type: AttributeType.STRING,
      },
      sortKey: {
        name: 'createdAt',
        type: AttributeType.STRING,
      },
      tableName: 'OrderPosDataV2',
      // to review
      billingMode: BillingMode.PAY_PER_REQUEST,
      removalPolicy,
    });

    this.campaignsStatisticsTableV3 = new DynamoTable(
      scope,
      'CampaignStatisticsV3',
      {
        partitionKey: {
          name: 'adSetId',
          type: AttributeType.STRING,
        },
        sortKey: {
          name: 'createdForDay',
          type: AttributeType.STRING,
        },
        tableName: 'CampaignStatisticsV3',
        // to review
        billingMode: BillingMode.PAY_PER_REQUEST,
        removalPolicy,
      }
    );
  }
}
