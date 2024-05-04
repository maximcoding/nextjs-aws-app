import { Duration, NestedStack } from 'aws-cdk-lib';
import { ISecurityGroup, IVpc } from 'aws-cdk-lib/aws-ec2';
import { IFunction, ILayerVersion, Runtime } from 'aws-cdk-lib/aws-lambda';
import { Construct } from 'constructs';
import { PrismaFunction } from './Functions/PrismaFunction';
import { S3BucketFunction } from './Functions/S3BucketFunction';
import { Region } from '../../../bin/env';
import { IBucket } from 'aws-cdk-lib/aws-s3';
import { Policy } from 'aws-cdk-lib/aws-iam';

interface PosLambdasProps {
  vpc: IVpc;
  region: Region;
  posConfigurationBucket: IBucket;
  systemManagerLayer: ILayerVersion;
  accessSystemManagerPolicy: Policy;
  prismaSecurityGroup: ISecurityGroup;
}

export default class PosLambdas extends NestedStack {
  public readonly getPos: IFunction;
  public readonly updatePosLocationId: IFunction;
  public readonly updatePos: IFunction;
  public readonly getConfigurationFile: IFunction;
  public readonly getLegacyIntegration: IFunction;

  constructor(scope: Construct, id: string, props: PosLambdasProps) {
    super(scope, id);
    const {
      vpc,
      systemManagerLayer,
      region,
      posConfigurationBucket,
      accessSystemManagerPolicy,
      prismaSecurityGroup,
    } = props;

    this.getPos = new PrismaFunction(this, 'getPos', {
      entry: './src/lambda/pos/common/getPos/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      systemManagerLayer,
      accessSystemManagerPolicy,
      outboundSecurityGroups: [prismaSecurityGroup],
    });

    this.updatePosLocationId = new PrismaFunction(this, 'updatePosLocationId', {
      entry: './src/lambda/pos/common/updatePosLocationId/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      systemManagerLayer,
      accessSystemManagerPolicy,
      outboundSecurityGroups: [prismaSecurityGroup],
    });

    this.updatePos = new PrismaFunction(this, 'updatePos', {
      entry: './src/lambda/pos/common/updatePos/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      systemManagerLayer,
      accessSystemManagerPolicy,
      outboundSecurityGroups: [prismaSecurityGroup],
    });

    this.getConfigurationFile = new S3BucketFunction(
      this,
      'getConfigurationFile',
      {
        entry: './src/lambda/pos/configuration/getConfigurationFile/index.ts',
        memorySize: 256,
        timeout: Duration.seconds(30),
        runtime: Runtime.NODEJS_16_X,
        bucketRegion: region,
        bucket: posConfigurationBucket,
        readAccess: true,
        writeAccess: false,
      }
    );

    this.getLegacyIntegration = new S3BucketFunction(
      this,
      'getLegacyIntegration',
      {
        entry: './src/lambda/pos/configuration/getLegacyIntegration/index.ts',
        memorySize: 256,
        timeout: Duration.seconds(30),
        runtime: Runtime.NODEJS_16_X,
        bucketRegion: region,
        bucket: posConfigurationBucket,
        readAccess: true,
      }
    );
  }
}
