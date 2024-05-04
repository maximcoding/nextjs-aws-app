import {
  StateMachine,
  StateMachineType,
  LogLevel,
  TaskInput,
  JsonPath,
  IStateMachine,
} from 'aws-cdk-lib/aws-stepfunctions';
import { Construct } from 'constructs';
import { StepFunctionsStartExecution } from 'aws-cdk-lib/aws-stepfunctions-tasks';
import { Duration } from 'aws-cdk-lib';
import StepFunctionsLogGroup from '../../CloudWatch/StepFunctionsLogs';

interface GetSquareDataStepsProps {
  getSquareConsumers: IStateMachine;
}

class GetSquareDataSteps extends Construct {
  public readonly state: StateMachine;

  constructor(scope: Construct, id: string, props: GetSquareDataStepsProps) {
    super(scope, id);

    const getSquareConsumers = new StepFunctionsStartExecution(
      this,
      'getSquareConsumers',
      {
        stateMachine: props.getSquareConsumers,
        input: TaskInput.fromObject({
          input: {
            storeId: JsonPath.stringAt('$.input.storeId'),
          },
        }),
      }
    );

    // may look trivial, but it is necessary for future "retries"
    const definition = getSquareConsumers;

    const logGroup = new StepFunctionsLogGroup(this, 'GetSquareDataStepsGroup');

    this.state = new StateMachine(this, 'GetSquareDataStateMachine', {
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

export default GetSquareDataSteps;
