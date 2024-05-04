import { NestedStack } from 'aws-cdk-lib';
import { Construct } from 'constructs';
import { Region } from '../../../bin/env';
import LambdaPolicies from '../../constructs/Lambdas/LambdaPolicies';

type PoliciesStackProps = {
  region: Region;
};

export default class PoliciesStack extends NestedStack {
  public readonly lambdaPolicies: LambdaPolicies;

  constructor(scope: Construct, id: string, props: PoliciesStackProps) {
    super(scope, id);

    const { region } = props;

    this.lambdaPolicies = new LambdaPolicies(this, 'LambdaPolicies', {
      region,
    });
  }
}
