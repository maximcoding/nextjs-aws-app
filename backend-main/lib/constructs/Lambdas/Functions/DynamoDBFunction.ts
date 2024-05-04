import { ITable } from 'aws-cdk-lib/aws-dynamodb';
import {
  NodejsFunction,
  NodejsFunctionProps,
} from 'aws-cdk-lib/aws-lambda-nodejs';
import { Construct } from 'constructs';
import { DynamoDBPermission } from '../../Databases/DynamoDatabase';

interface DynamoDBFunctionProps extends NodejsFunctionProps {
  table: ITable;
  permission: DynamoDBPermission;
}

export class DynamoDBFunction extends NodejsFunction {
  constructor(scope: Construct, id: string, props: DynamoDBFunctionProps) {
    const { table, permission } = props;
    super(scope, id, {
      ...props,
      environment: {
        ...(props.environment || {}),
        TABLE_NAME: table.tableName,
      },
    });

    if (permission === DynamoDBPermission.Read) {
      table.grantReadData(this);
    } else if (permission === DynamoDBPermission.Write) {
      table.grantWriteData(this);
    } else {
      throw new Error(`Incorrect permission: ${permission}`);
    }
  }
}
