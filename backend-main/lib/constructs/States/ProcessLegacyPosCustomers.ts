import { Construct } from 'constructs';
import {
  JsonPath,
  LogLevel,
  StateMachine,
  StateMachineType,
  Succeed,
} from 'aws-cdk-lib/aws-stepfunctions';
import { EcsRunTask } from 'aws-cdk-lib/aws-stepfunctions-tasks';
import { ECSTaskFactoryProps } from '../ECS/types';
import StepFunctionsLogGroup from '../CloudWatch/StepFunctionsLogs';
import { Duration } from 'aws-cdk-lib';

type ProcessLegacyPosCustomersProps = {
  processLegacyPosCustomersTaskFactory: (
    props: ECSTaskFactoryProps
  ) => EcsRunTask;
};

/**
 * Calls ECS task to process legacy POS customers list
 *
 * Input:
 *  - fileKey
 */
class ProcessLegacyPosCustomers extends Construct {
  public readonly state: StateMachine;

  constructor(
    scope: Construct,
    id: string,
    props: ProcessLegacyPosCustomersProps
  ) {
    super(scope, id);

    const runProcessLegacyPosCustomersTask =
      props.processLegacyPosCustomersTaskFactory({
        id: 'RunProcessLegacyPosCustomersTask',
        resultPath: JsonPath.DISCARD,
        environmentOverrides: [
          { name: 'fileKey', value: JsonPath.stringAt('$.input.fileKey') },
        ],
      });

    const definition = runProcessLegacyPosCustomersTask.next(
      new Succeed(this, 'Legacy POS customers processed')
    );

    const logGroup = new StepFunctionsLogGroup(
      this,
      'ProcessLegacyPosCustomersGroup'
    );

    this.state = new StateMachine(
      this,
      'ProcessLegacyPosCustomersStateMachine',
      {
        definition,
        timeout: Duration.hours(4),
        stateMachineType: StateMachineType.STANDARD,
        logs: {
          destination: logGroup,
          level: LogLevel.ALL,
        },
      }
    );
  }
}

export default ProcessLegacyPosCustomers;
