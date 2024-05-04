import { CfnOutput, RemovalPolicy, Stack, StackProps } from 'aws-cdk-lib';
import { Construct } from 'constructs';
import {
  BlockPublicAccess,
  Bucket,
  BucketEncryption,
  ObjectOwnership,
} from 'aws-cdk-lib/aws-s3';
import { Config, EnvironmentType } from '../../bin/env';

export default class S3Buckets extends Stack {
  static posImagesBucketArnOutput = 'PosImagesBucketArn';
  static posConfigurationBucketArnOutput = 'PosConfigurationBucketArn';
  static avatarBucketArnOutput = 'AvatarBucketArn';
  static legacyPosBucketArnOutput = 'LegacyPosBucketArn';

  private readonly logsBucket: Bucket;
  public readonly posImagesBucket: Bucket;
  public readonly posConfigurationBucket: Bucket;
  public readonly avatarBucket: Bucket;
  public readonly legacyPosBucket: Bucket;

  constructor(
    scope: Construct,
    id: string,
    props: StackProps & { config: Config }
  ) {
    super(scope, id, props);

    const isDev = props.config.type === EnvironmentType.DEV;

    const removalPolicy = {
      removalPolicy: isDev ? RemovalPolicy.DESTROY : RemovalPolicy.RETAIN,
      autoDeleteObjects: isDev,
    };

    this.logsBucket = new Bucket(this, 'LogsBucket', {
      objectOwnership: ObjectOwnership.BUCKET_OWNER_PREFERRED,
      encryption: BucketEncryption.S3_MANAGED,
      enforceSSL: true,
      ...removalPolicy,
    });

    this.posImagesBucket = new Bucket(this, 'PosImagesBucket', {
      objectOwnership: ObjectOwnership.BUCKET_OWNER_ENFORCED,
      versioned: true,
      encryption: BucketEncryption.S3_MANAGED,
      blockPublicAccess: new BlockPublicAccess({ blockPublicPolicy: false }),
      publicReadAccess: true,
      enforceSSL: true,
      serverAccessLogsBucket: this.logsBucket,
      serverAccessLogsPrefix: 'pos-images',
      ...removalPolicy,
    });

    this.posConfigurationBucket = new Bucket(this, 'PosConfigurationBucket', {
      objectOwnership: ObjectOwnership.BUCKET_OWNER_ENFORCED,
      versioned: true,
      encryption: BucketEncryption.S3_MANAGED,
      enforceSSL: true,
      serverAccessLogsBucket: this.logsBucket,
      serverAccessLogsPrefix: 'pos-config',
      ...removalPolicy,
    });

    this.avatarBucket = new Bucket(this, props.config.avatarBucket, {
      objectOwnership: ObjectOwnership.BUCKET_OWNER_ENFORCED,
      blockPublicAccess: new BlockPublicAccess({ blockPublicPolicy: false }),
      publicReadAccess: true,
      encryption: BucketEncryption.S3_MANAGED,
      versioned: true,
      enforceSSL: true,
      serverAccessLogsBucket: this.logsBucket,
      serverAccessLogsPrefix: 'avatars',
      ...removalPolicy,
    });

    this.legacyPosBucket = new Bucket(this, 'LegacyPosBucket', {
      objectOwnership: ObjectOwnership.BUCKET_OWNER_ENFORCED,
      versioned: true,
      encryption: BucketEncryption.S3_MANAGED,
      enforceSSL: true,
      serverAccessLogsBucket: this.logsBucket,
      serverAccessLogsPrefix: 'legacy-pos',
      ...removalPolicy,
    });

    new CfnOutput(this, 'pos_images_bucket_url', {
      value: this.posImagesBucket.bucketRegionalDomainName,
    });

    new CfnOutput(this, 'PosImagesBucketOutput', {
      exportName: S3Buckets.posImagesBucketArnOutput,
      value: this.posImagesBucket.bucketArn,
    });

    new CfnOutput(this, 'PosConfigurationBucketOutput', {
      exportName: S3Buckets.posConfigurationBucketArnOutput,
      value: this.posConfigurationBucket.bucketArn,
    });

    new CfnOutput(this, 'AvatarBucketArnOutput', {
      exportName: S3Buckets.avatarBucketArnOutput,
      value: this.avatarBucket.bucketArn,
    });

    new CfnOutput(this, 'LegacyPosBucketArnOutput', {
      exportName: S3Buckets.legacyPosBucketArnOutput,
      value: this.legacyPosBucket.bucketArn,
    });
  }
}
