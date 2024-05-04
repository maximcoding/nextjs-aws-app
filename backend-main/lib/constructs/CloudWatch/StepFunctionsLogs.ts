import { RemovalPolicy } from 'aws-cdk-lib';
import { LogGroup, LogGroupProps, RetentionDays } from 'aws-cdk-lib/aws-logs';
import { Construct } from 'constructs';

const NAME_PREFIX = '/aws/vendedlogs/states/';

export default class StepFunctionsLogGroup extends LogGroup {
  constructor(scope: Construct, id: string, props?: LogGroupProps) {
    /*
      Why? We encountered an error "Invalid Logging Configuration: The CloudWatch Logs Resource Policy size was exceeded."
      solution src: https://docs.aws.amazon.com/step-functions/latest/dg/bp-cwl.html
    */
    const logGroupName = props?.logGroupName || `${NAME_PREFIX}${id}V2`;
    super(scope, id, {
      ...(props || {}),
      retention: RetentionDays.TWO_WEEKS,
      removalPolicy: RemovalPolicy.DESTROY,
      logGroupName,
    });
  }
}
