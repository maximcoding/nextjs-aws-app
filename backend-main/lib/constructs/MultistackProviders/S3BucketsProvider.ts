import { Fn } from 'aws-cdk-lib';
import { Construct } from 'constructs';
import { Bucket, IBucket } from 'aws-cdk-lib/aws-s3';
import S3BucketsStack from '../../stacks/S3Buckets';

export class S3BucketsProvider extends Construct {
  public readonly posImagesBucket: IBucket;
  public readonly posConfigurationBucket: IBucket;
  public readonly avatarBucket: IBucket;
  public readonly legacyPosBucket: IBucket;

  constructor(scope: Construct, id: string) {
    super(scope, id);

    this.posImagesBucket = Bucket.fromBucketArn(
      this,
      'PosImagesBucket',
      Fn.importValue(S3BucketsStack.posImagesBucketArnOutput)
    );

    this.posConfigurationBucket = Bucket.fromBucketArn(
      this,
      'PosConfigurationBucket',
      Fn.importValue(S3BucketsStack.posConfigurationBucketArnOutput)
    );

    this.avatarBucket = Bucket.fromBucketArn(
      this,
      'AvatarBucket',
      Fn.importValue(S3BucketsStack.avatarBucketArnOutput)
    );

    this.legacyPosBucket = Bucket.fromBucketArn(
      this,
      'LegacyPosBucket',
      Fn.importValue(S3BucketsStack.legacyPosBucketArnOutput)
    );
  }
}
