import { Construct } from 'constructs';
import CampaignLambdas from '../../constructs/Lambdas/Campaign';
import CsrpLambdas from '../../constructs/Lambdas/Csrp';
import GroupLambdas from '../../constructs/Lambdas/Group';
import LambdaPolicies from '../../constructs/Lambdas/LambdaPolicies';
import OrderLambdas from '../../constructs/Lambdas/Order';
import PosLambdas from '../../constructs/Lambdas/Pos';
import SocialLambdas from '../../constructs/Lambdas/Social';
import SquareLambdas from '../../constructs/Lambdas/Square';
import StoreLambdas from '../../constructs/Lambdas/Store';
import StripeLambdas from '../../constructs/Lambdas/Stripe';
import UserLambdas from '../../constructs/Lambdas/User';
import ConsumerLambdas from '../../constructs/Lambdas/Consumer';
import StatisticsLambdas from '../../constructs/Lambdas/Statistics';
import CloverLambdas from '../../constructs/Lambdas/Clover';
import { LambdaLayers } from '../../constructs/Lambdas/Layers';
import { Region } from '../../../bin/env';
import AudienceLambdas from '../../constructs/Lambdas/Audience';
import AdSetLambdas from '../../constructs/Lambdas/AdSets';
import CommonLambdas from '../../constructs/Lambdas/Common';
import { DatabasesProvider } from '../../constructs/MultistackProviders/DatabasesProvider';
import { S3BucketsProvider } from '../../constructs/MultistackProviders/S3BucketsProvider';
import LegacyPosLambdas from '../../constructs/Lambdas/LegacyPos';
import VpcProvider from '../../constructs/MultistackProviders/VpcProvider';
import TelemetryLambdas from '../../constructs/Lambdas/Telemetry';

type LambdasProps = {
  vpcProvider: VpcProvider;
  databasesProvider: DatabasesProvider;
  restApiUrl: string;
  region: Region;
  lambdaPolicies: LambdaPolicies;
  s3BucketsProvider: S3BucketsProvider;
};

export default class LambdasStack extends Construct {
  public readonly campaignLambdas: CampaignLambdas;
  public readonly cloverLambdas: CloverLambdas;
  public readonly csrpLambdas: CsrpLambdas;
  public readonly consumerLambdas: ConsumerLambdas;
  public readonly groupLambdas: GroupLambdas;
  public readonly orderLambdas: OrderLambdas;
  public readonly posLambdas: PosLambdas;
  public readonly socialLambdas: SocialLambdas;
  public readonly squareLambdas: SquareLambdas;
  public readonly userLambdas: UserLambdas;
  public readonly storeLambdas: StoreLambdas;
  public readonly stripeLambdas: StripeLambdas;
  public readonly statisticsLambdas: StatisticsLambdas;
  public readonly audienceLambdas: AudienceLambdas;
  public readonly adSetLambdas: AdSetLambdas;
  public readonly commonLambdas: CommonLambdas;
  public readonly legacyPosLambdas: LegacyPosLambdas;
  public readonly telemetryLambdas: TelemetryLambdas;

  public readonly lambdaLayers: LambdaLayers;

  constructor(scope: Construct, id: string, props: LambdasProps) {
    super(scope, id);

    const {
      vpcProvider,
      databasesProvider,
      restApiUrl,
      region,
      lambdaPolicies,
      s3BucketsProvider,
    } = props;

    this.lambdaLayers = new LambdaLayers(this, {
      region,
    });

    this.campaignLambdas = new CampaignLambdas(this, 'CampaignLambdas', {
      vpc: vpcProvider.mainVpc,
      prismaSecurityGroup: vpcProvider.prismaPrimarySecurityGroup,
      defaultSecurityGroup: vpcProvider.defaultAllOutboundSecurityGroup,
      accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
      systemManagerLayer: this.lambdaLayers.systemManagerLayer,
    });

    this.cloverLambdas = new CloverLambdas(this, 'CloverLambdas', {
      vpc: vpcProvider.mainVpc,
      accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
      cloverLayer: this.lambdaLayers.cloverLayer,
      systemManagerLayer: this.lambdaLayers.systemManagerLayer,
      prismaSecurityGroup: vpcProvider.prismaPrimarySecurityGroup,
      defaultSecurityGroup: vpcProvider.defaultAllOutboundSecurityGroup,
    });

    this.csrpLambdas = new CsrpLambdas(this, 'CsrpLambdas', {
      vpc: vpcProvider.mainVpc,
      systemManagerLayer: this.lambdaLayers.systemManagerLayer,
      accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
      prismaSecurityGroup: vpcProvider.prismaPrimarySecurityGroup,
    });

    this.consumerLambdas = new ConsumerLambdas(this, 'ConsumerLambdas', {
      vpc: vpcProvider.mainVpc,
      prismaSecurityGroup: vpcProvider.prismaPrimarySecurityGroup,
      databasesProvider,
      systemManagerLayer: this.lambdaLayers.systemManagerLayer,
      accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
    });

    this.groupLambdas = new GroupLambdas(this, 'GroupLambdas', {
      vpc: vpcProvider.mainVpc,
      systemManagerLayer: this.lambdaLayers.systemManagerLayer,
      accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
      prismaSecurityGroup: vpcProvider.prismaPrimarySecurityGroup,
    });

    this.orderLambdas = new OrderLambdas(this, 'OrderLambdas', {
      vpc: vpcProvider.mainVpc,
      databasesProvider,
      systemManagerLayer: this.lambdaLayers.systemManagerLayer,
      accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
      prismaSecurityGroup: vpcProvider.prismaPrimarySecurityGroup,
    });

    this.posLambdas = new PosLambdas(this, 'PosLambdas', {
      vpc: vpcProvider.mainVpc,
      systemManagerLayer: this.lambdaLayers.systemManagerLayer,
      accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
      posConfigurationBucket: s3BucketsProvider.posConfigurationBucket,
      region,
      prismaSecurityGroup: vpcProvider.prismaPrimarySecurityGroup,
    });

    this.squareLambdas = new SquareLambdas(this, 'SquareLambdas', {
      vpc: vpcProvider.mainVpc,
      prismaSecurityGroup: vpcProvider.prismaPrimarySecurityGroup,
      defaultSecurityGroup: vpcProvider.defaultAllOutboundSecurityGroup,
      restApiUrl,
      accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
      systemManagerLayer: this.lambdaLayers.systemManagerLayer,
    });

    this.userLambdas = new UserLambdas(this, 'UserLambdas', {
      vpc: vpcProvider.mainVpc,
      prismaSecurityGroup: vpcProvider.prismaPrimarySecurityGroup,
      lambdaPolicies: lambdaPolicies,
      systemManagerLayer: this.lambdaLayers.systemManagerLayer,
    });

    this.stripeLambdas = new StripeLambdas(this, 'StripeLambdas', {
      vpc: vpcProvider.mainVpc,
      policies: lambdaPolicies,
      lambdaLayers: this.lambdaLayers,
      defaultSecurityGroup: vpcProvider.defaultAllOutboundSecurityGroup,
    });

    this.storeLambdas = new StoreLambdas(this, 'StoreLambdas', {
      vpc: vpcProvider.mainVpc,
      systemManagerLayer: this.lambdaLayers.systemManagerLayer,
      accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
      prismaSecurityGroup: vpcProvider.prismaPrimarySecurityGroup,
    });

    this.audienceLambdas = new AudienceLambdas(this, 'AudienceLambdas', {
      vpc: vpcProvider.mainVpc,
      systemManagerLayer: this.lambdaLayers.systemManagerLayer,
      accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
      prismaSecurityGroup: vpcProvider.prismaPrimarySecurityGroup,
      defaultSecurityGroup: vpcProvider.defaultAllOutboundSecurityGroup,
    });

    this.adSetLambdas = new AdSetLambdas(this, 'AdSetLambdas', {
      vpc: vpcProvider.mainVpc,
      systemManagerLayer: this.lambdaLayers.systemManagerLayer,
      accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
      prismaSecurityGroup: vpcProvider.prismaPrimarySecurityGroup,
    });

    this.commonLambdas = new CommonLambdas(this, 'CommonLambdas', {
      vpc: vpcProvider.mainVpc,
      systemManagerLayer: this.lambdaLayers.systemManagerLayer,
      accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
      cryptoLayer: this.lambdaLayers.cryptoLayer,
      defaultSecurityGroup: vpcProvider.defaultAllOutboundSecurityGroup,
    });

    this.socialLambdas = new SocialLambdas(this, 'SocialLambdas', {
      vpc: vpcProvider.mainVpc,
      systemManagerLayer: this.lambdaLayers.systemManagerLayer,
      accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
      prismaSecurityGroup: vpcProvider.prismaPrimarySecurityGroup,
      defaultSecurityGroup: vpcProvider.defaultAllOutboundSecurityGroup,
      avatarBucket: s3BucketsProvider.avatarBucket,
      region,
    });

    this.statisticsLambdas = new StatisticsLambdas(this, 'StatisticsLambdas', {
      vpc: vpcProvider.mainVpc,
      databasesProvider,
      systemManagerLayer: this.lambdaLayers.systemManagerLayer,
      accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
      prismaSecurityGroup: vpcProvider.prismaPrimarySecurityGroup,
      defaultSecurityGroup: vpcProvider.defaultAllOutboundSecurityGroup,
    });

    this.legacyPosLambdas = new LegacyPosLambdas(this, 'LegacyPosLambdas', {
      vpc: vpcProvider.mainVpc,
      systemManagerLayer: this.lambdaLayers.systemManagerLayer,
      accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
      region,
      prismaSecurityGroup: vpcProvider.prismaPrimarySecurityGroup,
      legacyPosBucket: s3BucketsProvider.legacyPosBucket,
      posConfigurationBucket: s3BucketsProvider.posConfigurationBucket,
      cryptoLayer: this.lambdaLayers.cryptoLayer,
      databasesProvider,
    });

    this.telemetryLambdas = new TelemetryLambdas(this, 'TelemetryLambdas', {
      vpc: vpcProvider.mainVpc,
      systemManagerLayer: this.lambdaLayers.systemManagerLayer,
      accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
      prismaSecurityGroup: vpcProvider.prismaPrimarySecurityGroup,
    });
  }
}
