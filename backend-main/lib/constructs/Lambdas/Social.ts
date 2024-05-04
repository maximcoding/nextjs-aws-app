import { Duration, NestedStack } from 'aws-cdk-lib';
import { ISecurityGroup, IVpc } from 'aws-cdk-lib/aws-ec2';
import { IFunction, ILayerVersion, Runtime } from 'aws-cdk-lib/aws-lambda';
import { Construct } from 'constructs';
import { PrismaFunction } from './Functions/PrismaFunction';
import { FacebookFunction } from './Functions/FacebookFunction';
import { S3BucketFunction } from './Functions/S3BucketFunction';
import { SystemManagerFunction } from './Functions/SystemManagerFunction';
import { IBucket } from 'aws-cdk-lib/aws-s3';
import { Policy } from 'aws-cdk-lib/aws-iam';

interface SocialLambdasProps {
  vpc: IVpc;
  prismaSecurityGroup: ISecurityGroup;
  defaultSecurityGroup: ISecurityGroup;
  systemManagerLayer: ILayerVersion;
  accessSystemManagerPolicy: Policy;
  avatarBucket: IBucket;
  region: string;
}

export default class SocialLambdas extends NestedStack {
  public readonly getFacebookPagePosts: IFunction;
  public readonly getInstagramMedia: IFunction;
  public readonly upsertSocialContent: IFunction;
  public readonly getStoredSocialContent: IFunction;
  public readonly saveSocial: IFunction;
  public readonly connectToFacebookBusiness: IFunction;
  public readonly getSocial: IFunction;
  public readonly getFacebookPages: IFunction;
  public readonly setFacebookPage: IFunction;
  public readonly connectToInstagram: IFunction;
  public readonly setInstagramPage: IFunction;
  public readonly saveAvatarFromUrl: IFunction;
  public readonly verifyFacebookWebhook: IFunction;
  public readonly subscribeToFacebookWebhooks: IFunction;
  public readonly getLatestSocialContentForGroup: IFunction;
  public readonly connectToPlaceholder: IFunction;

  constructor(scope: Construct, id: string, props: SocialLambdasProps) {
    super(scope, id);
    const {
      vpc,
      prismaSecurityGroup,
      defaultSecurityGroup,
      systemManagerLayer,
      accessSystemManagerPolicy,
      avatarBucket,
      region,
    } = props;

    this.saveSocial = new PrismaFunction(this, 'saveSocial', {
      entry: './src/lambda/social/common/saveSocial/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      outboundSecurityGroups: [prismaSecurityGroup],
      systemManagerLayer,
      accessSystemManagerPolicy,
    });

    this.getFacebookPagePosts = new FacebookFunction(
      this,
      'getFacebookPagePosts',
      {
        entry: './src/lambda/social/facebook/getFacebookPagePosts/index.ts',
        memorySize: 256,
        timeout: Duration.minutes(1.5),
        runtime: Runtime.NODEJS_16_X,
        vpc,
        outboundSecurityGroups: [defaultSecurityGroup],
      }
    );

    this.getInstagramMedia = new FacebookFunction(this, 'getInstagramMedia', {
      entry: './src/lambda/social/instagram/getInstagramMedia/index.ts',
      memorySize: 256,
      timeout: Duration.minutes(1.5),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      outboundSecurityGroups: [defaultSecurityGroup],
    });

    this.upsertSocialContent = new PrismaFunction(this, 'upsertSocialContent', {
      entry: './src/lambda/social/common/upsertSocialContent/index.ts',
      memorySize: 256,
      timeout: Duration.minutes(2),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      outboundSecurityGroups: [prismaSecurityGroup],
      systemManagerLayer,
      accessSystemManagerPolicy,
    });

    this.getStoredSocialContent = new PrismaFunction(
      this,
      'getStoredSocialContent',
      {
        entry: './src/lambda/social/common/getStoredSocialContent/index.ts',
        // it can contain a lot of data
        memorySize: 1024,
        timeout: Duration.seconds(15),
        runtime: Runtime.NODEJS_16_X,
        vpc,
        outboundSecurityGroups: [prismaSecurityGroup],
        systemManagerLayer,
        accessSystemManagerPolicy,
      }
    );

    this.connectToFacebookBusiness = new FacebookFunction(
      this,
      'connectToFacebookBusiness',
      {
        entry:
          './src/lambda/social/facebook/connectToFacebookBusiness/index.ts',
        memorySize: 256,
        timeout: Duration.minutes(1.5),
        runtime: Runtime.NODEJS_16_X,
        vpc,
        outboundSecurityGroups: [defaultSecurityGroup],
      }
    );

    this.getSocial = new PrismaFunction(this, 'getSocial', {
      entry: './src/lambda/social/common/getSocial/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      outboundSecurityGroups: [prismaSecurityGroup],
      systemManagerLayer,
      accessSystemManagerPolicy,
    });

    this.getFacebookPages = new FacebookFunction(this, 'getFacebookPages', {
      entry: './src/lambda/social/facebook/getFacebookPages/index.ts',
      memorySize: 256,
      timeout: Duration.minutes(1.5),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      outboundSecurityGroups: [defaultSecurityGroup],
    });

    this.setFacebookPage = new FacebookFunction(this, 'setFacebookPage', {
      entry: './src/lambda/social/facebook/setFacebookPage/index.ts',
      memorySize: 256,
      timeout: Duration.minutes(1.5),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      outboundSecurityGroups: [defaultSecurityGroup],
    });

    this.connectToInstagram = new FacebookFunction(this, 'connectToInstagram', {
      entry: './src/lambda/social/instagram/connectToInstagram/index.ts',
      memorySize: 256,
      timeout: Duration.minutes(1.5),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      outboundSecurityGroups: [defaultSecurityGroup],
    });

    this.setInstagramPage = new FacebookFunction(this, 'setInstagramPage', {
      entry: './src/lambda/social/instagram/setInstagramPage/index.ts',
      memorySize: 256,
      timeout: Duration.minutes(1.5),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      outboundSecurityGroups: [defaultSecurityGroup],
    });

    this.saveAvatarFromUrl = new S3BucketFunction(this, 'SaveAvatarFromUrl', {
      entry: './src/lambda/s3/saveAvatarFromUrl/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      bucket: avatarBucket,
      bucketRegion: region,
      vpc,
      readAccess: false,
      writeAccess: true,
      putAccess: true,
    });

    this.verifyFacebookWebhook = new SystemManagerFunction(
      this,
      'verifyFacebookWebhook',
      {
        entry: './src/lambda/social/facebook/verifyFacebookWebhook/index.ts',
        memorySize: 256,
        timeout: Duration.minutes(1.5),
        runtime: Runtime.NODEJS_16_X,
        systemManagerLayer,
        accessSystemManagerPolicy,
        outboundSecurityGroups: [defaultSecurityGroup],
        vpc,
      }
    );

    this.subscribeToFacebookWebhooks = new FacebookFunction(
      this,
      'subscribeToFacebookWebhooks',
      {
        entry:
          './src/lambda/social/facebook/subscribeToFacebookWebhooks/index.ts',
        memorySize: 256,
        timeout: Duration.seconds(30),
        runtime: Runtime.NODEJS_16_X,
        outboundSecurityGroups: [defaultSecurityGroup],
        vpc,
      }
    );

    this.getLatestSocialContentForGroup = new FacebookFunction(
      this,
      'getLatestSocialContentForGroup',
      {
        entry:
          './src/lambda/social/common/getLatestSocialContentForGroup/index.ts',
        memorySize: 256,
        timeout: Duration.seconds(30),
        runtime: Runtime.NODEJS_16_X,
        outboundSecurityGroups: [defaultSecurityGroup],
        vpc,
      }
    );

    this.connectToPlaceholder = new PrismaFunction(
      this,
      'connectToPlaceholder',
      {
        entry: './src/lambda/social/facebook/connectToPlaceholder/index.ts',
        memorySize: 256,
        timeout: Duration.seconds(30),
        runtime: Runtime.NODEJS_16_X,
        outboundSecurityGroups: [defaultSecurityGroup],
        vpc,
        systemManagerLayer,
        accessSystemManagerPolicy,
      }
    );
  }
}
