import { Duration, NestedStack } from 'aws-cdk-lib';
import { ISecurityGroup, IVpc } from 'aws-cdk-lib/aws-ec2';
import { IFunction, ILayerVersion, Runtime } from 'aws-cdk-lib/aws-lambda';
import { Construct } from 'constructs';
import { FacebookFunction } from './Functions/FacebookFunction';
import { PrismaFunction } from './Functions/PrismaFunction';
import { SystemManagerFunction } from './Functions/SystemManagerFunction';
import { Policy } from 'aws-cdk-lib/aws-iam';

interface CampaignLambdasProps {
  vpc: IVpc;
  prismaSecurityGroup: ISecurityGroup;
  defaultSecurityGroup: ISecurityGroup;
  accessSystemManagerPolicy: Policy;
  systemManagerLayer: ILayerVersion;
}

export default class CampaignLambdas extends NestedStack {
  public readonly createCampaignInDb: IFunction;
  public readonly getCampaign: IFunction;
  public readonly updateCampaign: IFunction;
  public readonly createFacebookCampaign: IFunction;
  public readonly createFacebookAds: IFunction;
  public readonly pauseFacebookCampaign: IFunction;
  public readonly getCampaignBy: IFunction;
  public readonly getCampaignsBy: IFunction;
  public readonly getCampaignCommitmentOptions: IFunction;
  public readonly editCampaignContent: IFunction;
  public readonly getCampaignContent: IFunction;
  public readonly adjustCampaignBudget: IFunction;
  public readonly extendFacebookAdSets: IFunction;

  constructor(scope: Construct, id: string, props: CampaignLambdasProps) {
    super(scope, id);
    const {
      vpc,
      prismaSecurityGroup,
      defaultSecurityGroup,
      accessSystemManagerPolicy,
      systemManagerLayer,
    } = props;

    this.createCampaignInDb = new PrismaFunction(this, 'createCampaign', {
      entry: './src/lambda/campaign/common/createCampaign/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      outboundSecurityGroups: [prismaSecurityGroup],
      systemManagerLayer,
      accessSystemManagerPolicy,
    });

    this.getCampaign = new PrismaFunction(this, 'getCampaign', {
      entry: './src/lambda/campaign/common/getCampaign/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      outboundSecurityGroups: [prismaSecurityGroup],
      systemManagerLayer,
      accessSystemManagerPolicy,
    });

    this.updateCampaign = new PrismaFunction(this, 'updateCampaign', {
      entry: './src/lambda/campaign/common/updateCampaign/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      outboundSecurityGroups: [prismaSecurityGroup],
      systemManagerLayer,
      accessSystemManagerPolicy,
    });

    this.createFacebookCampaign = new FacebookFunction(
      this,
      'createFacebookCampaign',
      {
        entry: './src/lambda/campaign/facebook/createCampaign/index.ts',
        memorySize: 256,
        timeout: Duration.seconds(20),
        runtime: Runtime.NODEJS_16_X,
        vpc,
        outboundSecurityGroups: [defaultSecurityGroup],
      }
    );

    this.createFacebookAds = new FacebookFunction(this, 'createFacebookAds', {
      entry: './src/lambda/campaign/facebook/createAds/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(20),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      outboundSecurityGroups: [defaultSecurityGroup],
    });

    this.pauseFacebookCampaign = new FacebookFunction(
      this,
      'pauseFacebookCampaign',
      {
        entry: './src/lambda/campaign/facebook/pauseCampaign/index.ts',
        memorySize: 256,
        timeout: Duration.seconds(20),
        runtime: Runtime.NODEJS_16_X,
        vpc,
        outboundSecurityGroups: [defaultSecurityGroup],
      }
    );

    this.getCampaignBy = new PrismaFunction(this, 'getCampaignBy', {
      entry: './src/lambda/campaign/common/getCampaignBy/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(20),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      outboundSecurityGroups: [prismaSecurityGroup],
      systemManagerLayer,
      accessSystemManagerPolicy,
    });

    this.getCampaignsBy = new PrismaFunction(this, 'getCampaignsBy', {
      entry: './src/lambda/campaign/common/getCampaignsBy/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(20),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      outboundSecurityGroups: [prismaSecurityGroup],
      systemManagerLayer,
      accessSystemManagerPolicy,
    });

    this.getCampaignCommitmentOptions = new SystemManagerFunction(
      this,
      'getCampaignCommitmentOptions',
      {
        entry:
          './src/lambda/campaign/common/getCampaignCommitmentOptions/index.ts',
        memorySize: 256,
        timeout: Duration.seconds(20),
        runtime: Runtime.NODEJS_16_X,
        vpc,
        accessSystemManagerPolicy,
        systemManagerLayer,
        outboundSecurityGroups: [defaultSecurityGroup],
      }
    );

    this.editCampaignContent = new FacebookFunction(
      this,
      'editCampaignContent',
      {
        entry: './src/lambda/campaign/facebook/editCampaignContent/index.ts',
        memorySize: 256,
        timeout: Duration.seconds(20),
        runtime: Runtime.NODEJS_16_X,
        vpc,
        outboundSecurityGroups: [defaultSecurityGroup],
      }
    );

    this.getCampaignContent = new PrismaFunction(this, 'getCampaignContent', {
      entry: './src/lambda/campaign/common/getCampaignContent/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(20),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      outboundSecurityGroups: [prismaSecurityGroup],
      systemManagerLayer,
      accessSystemManagerPolicy,
    });

    this.adjustCampaignBudget = new FacebookFunction(
      this,
      'adjustCampaignBudget',
      {
        entry: './src/lambda/campaign/facebook/adjustCampaignBudget/index.ts',
        memorySize: 256,
        timeout: Duration.seconds(20),
        runtime: Runtime.NODEJS_16_X,
        vpc,
        outboundSecurityGroups: [defaultSecurityGroup],
      }
    );

    this.extendFacebookAdSets = new FacebookFunction(
      this,
      'extendFacebookAdSets',
      {
        entry: './src/lambda/campaign/facebook/extendAdSets/index.ts',
        memorySize: 256,
        timeout: Duration.seconds(30),
        runtime: Runtime.NODEJS_16_X,
        outboundSecurityGroups: [defaultSecurityGroup],
        vpc,
      }
    );
  }
}
