import { Policy } from 'aws-cdk-lib/aws-iam';
import { Construct } from 'constructs';
import {
  SystemManagerFunction,
  SystemManagerFunctionProps,
} from './SystemManagerFunction';

interface TriggerStepFunctionProps extends SystemManagerFunctionProps {
  stateMachineArn: string;
  stepFunctionsExecutionPolicy: Policy;
}

export class TriggerStepFunction extends SystemManagerFunction {
  constructor(scope: Construct, id: string, props: TriggerStepFunctionProps) {
    const { stateMachineArn, environment, stepFunctionsExecutionPolicy } =
      props;
    super(scope, id, {
      ...props,
      environment: {
        ...environment,
        STATE_MACHINE_ARN: stateMachineArn,
      },
    });

    this.role?.attachInlinePolicy(stepFunctionsExecutionPolicy);
  }
}
