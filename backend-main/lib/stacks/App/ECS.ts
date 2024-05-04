import { NestedStack } from 'aws-cdk-lib';
import { IVpc } from 'aws-cdk-lib/aws-ec2';
import { Construct } from 'constructs';
import { DatabasesProvider } from '../../constructs/MultistackProviders/DatabasesProvider';
import ECS from '../../constructs/ECS';
import { S3BucketsProvider } from '../../constructs/MultistackProviders/S3BucketsProvider';

type ECSStackProps = {
  vpc: IVpc;
  databasesProvider: DatabasesProvider;
  s3BucketsProvider: S3BucketsProvider;
  region: string;
};

export default class ECSStack extends NestedStack {
  public readonly ecsTasks: ECS;

  constructor(scope: Construct, id: string, props: ECSStackProps) {
    super(scope, id);

    this.ecsTasks = new ECS(this, 'ECS Tasks', {
      vpc: props.vpc,
      databasesProvider: props.databasesProvider,
      s3BucketsProvider: props.s3BucketsProvider,
      region: props.region,
    });
  }
}
