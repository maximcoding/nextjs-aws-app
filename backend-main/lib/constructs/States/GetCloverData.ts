import { Construct } from 'constructs';
import {
  JsonPath,
  LogLevel,
  StateMachine,
  StateMachineType,
  Succeed,
} from 'aws-cdk-lib/aws-stepfunctions';
import { EcsRunTask } from 'aws-cdk-lib/aws-stepfunctions-tasks';
import StepFunctionsLogGroup from '../CloudWatch/StepFunctionsLogs';
import { Duration } from 'aws-cdk-lib';
import { ECSTaskFactoryProps } from '../ECS/types';

interface GetCloverDataStepsProps {
  getCloverDataTaskFactory: (props: ECSTaskFactoryProps) => EcsRunTask;
}

class GetCloverDataSteps extends Construct {
  public readonly state: StateMachine;

  constructor(scope: Construct, id: string, props: GetCloverDataStepsProps) {
    super(scope, id);

    const runGetCloverDataTask = props.getCloverDataTaskFactory({
      id: 'RunGetCloverDataTask',
      resultPath: '$.getCloverDataTaskExecution',
      environmentOverrides: [
        { name: 'merchantId', value: JsonPath.stringAt('$.input.merchantId') },
        { name: 'storeId', value: JsonPath.stringAt('$.input.storeId') },
      ],
    });

    const definition = runGetCloverDataTask.next(
      new Succeed(this, 'Clover data handled')
    );

    const logGroup = new StepFunctionsLogGroup(this, 'GetCloverDataStepsGroup');

    this.state = new StateMachine(this, 'GetCloverDataStateMachine', {
      definition,
      timeout: Duration.hours(3),
      stateMachineType: StateMachineType.STANDARD,
      logs: {
        destination: logGroup,
        level: LogLevel.ALL,
      },
    });
  }
}

export default GetCloverDataSteps;
