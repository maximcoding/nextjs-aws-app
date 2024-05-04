import { Construct } from 'constructs';
import {
  JsonPath,
  LogLevel,
  StateMachine,
  StateMachineType,
  Succeed,
  TaskInput,
} from 'aws-cdk-lib/aws-stepfunctions';
import { IFunction } from 'aws-cdk-lib/aws-lambda';
import { LambdaInvoke } from 'aws-cdk-lib/aws-stepfunctions-tasks';
import { Duration } from 'aws-cdk-lib';
import StepFunctionsLogGroup from '../CloudWatch/StepFunctionsLogs';

interface SaveSocialContentStepsProps {
  upsertSocialContent: IFunction;
}

class SaveSocialContentSteps extends Construct {
  public readonly state: StateMachine;

  constructor(
    scope: Construct,
    id: string,
    props: SaveSocialContentStepsProps
  ) {
    super(scope, id);

    const upsertSocialContent = new LambdaInvoke(
      this,
      'UpsertSocialContentJob',
      {
        lambdaFunction: props.upsertSocialContent,
        payload: TaskInput.fromObject({
          arguments: {
            groupId: JsonPath.stringAt('$.input.groupId'),
            socialContent: JsonPath.listAt('$.input.socialContent'),
          },
        }),
      }
    );

    const logGroup = new StepFunctionsLogGroup(this, 'SaveSocialContentSteps');

    const definition = upsertSocialContent.next(
      new Succeed(this, 'Social Content saved', {
        outputPath: JsonPath.DISCARD,
      })
    );

    this.state = new StateMachine(this, 'SaveSocialContentStepsStateMachine', {
      definition,
      timeout: Duration.minutes(10),
      stateMachineType: StateMachineType.STANDARD,
      logs: {
        destination: logGroup,
        level: LogLevel.ALL,
      },
    });
  }
}

export default SaveSocialContentSteps;
