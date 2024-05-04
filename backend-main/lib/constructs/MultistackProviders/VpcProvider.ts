import { ISecurityGroup, IVpc, SecurityGroup, Vpc } from 'aws-cdk-lib/aws-ec2';
import { StringParameter } from 'aws-cdk-lib/aws-ssm';
import { Construct } from 'constructs';
import VpcStack from '../../stacks/Vpc';

/**
 * This class is used to import vpcs to the current stack.
 * It tries to retrieve StackOutputs of VpcStack and serves it to other resources
 */
export default class VpcProvider extends Construct {
  public readonly mainVpc: IVpc;
  public readonly prismaPrimarySecurityGroup: ISecurityGroup;
  public readonly defaultAllOutboundSecurityGroup: ISecurityGroup;

  constructor(scope: Construct, id: string) {
    super(scope, id);

    this.mainVpc = Vpc.fromLookup(this, 'MainVpc', {
      vpcId: StringParameter.valueFromLookup(this, VpcStack.mainVPCIdOutput),
    });

    this.prismaPrimarySecurityGroup = SecurityGroup.fromSecurityGroupId(
      this,
      'PrismaPrimarySecurityGroup',
      StringParameter.valueFromLookup(
        this,
        VpcStack.prismaPrimarySecurityGroupIdOutput
      )
    );

    this.defaultAllOutboundSecurityGroup = SecurityGroup.fromSecurityGroupId(
      this,
      'DefaultAllOutboundSecurityGroup',
      StringParameter.valueFromLookup(
        this,
        VpcStack.defaultAllOutboundSecurityGroupIdOutput
      )
    );
  }
}
