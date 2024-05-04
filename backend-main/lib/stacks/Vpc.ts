import { Stack, StackProps } from 'aws-cdk-lib';
import { Vpc, SubnetType, SecurityGroup } from 'aws-cdk-lib/aws-ec2';
import { StringParameter } from 'aws-cdk-lib/aws-ssm';
import { Construct } from 'constructs';

export default class VpcStack extends Stack {
  private readonly mainVpc: Vpc;
  private readonly prismaPrimarySecurityGroup: SecurityGroup;
  private readonly defaultAllOutboundSecurityGroup: SecurityGroup;

  static mainVPCIdOutput = 'mainVpcId';
  static prismaPrimarySecurityGroupIdOutput = 'prismaPrimarySecurityGroupId';
  static defaultAllOutboundSecurityGroupIdOutput =
    'defaultAllOutboundSecurityGroupId';

  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, props);
    this.mainVpc = new Vpc(this, 'MainVpc', {
      natGateways: 2,
      maxAzs: 2,
      subnetConfiguration: [
        {
          name: 'MainPublic',
          subnetType: SubnetType.PUBLIC,
          mapPublicIpOnLaunch: false,
          reserved: false,
        },
        {
          name: 'MainPrivateWithNat',
          subnetType: SubnetType.PRIVATE_WITH_EGRESS,
        },
      ],
    });

    this.prismaPrimarySecurityGroup = new SecurityGroup(
      this,
      'PrismaPrimarySecurityGroup',
      {
        vpc: this.mainVpc,
        allowAllOutbound: true,
      }
    );

    this.defaultAllOutboundSecurityGroup = new SecurityGroup(
      this,
      'DefaultAllOutboundSecurityGroup',
      {
        vpc: this.mainVpc,
        allowAllOutbound: true,
      }
    );

    new StringParameter(this, 'MainVpcOutput', {
      parameterName: VpcStack.mainVPCIdOutput,
      stringValue: this.mainVpc.vpcId,
    });

    new StringParameter(this, 'PrismaPrimarySecurityGroupOutput', {
      parameterName: VpcStack.prismaPrimarySecurityGroupIdOutput,
      stringValue: this.prismaPrimarySecurityGroup.securityGroupId,
    });

    new StringParameter(this, 'DefaultAllOutboundSecurityGroupOutput', {
      parameterName: VpcStack.defaultAllOutboundSecurityGroupIdOutput,
      stringValue: this.defaultAllOutboundSecurityGroup.securityGroupId,
    });
  }
}
