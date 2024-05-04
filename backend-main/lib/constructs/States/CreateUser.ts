import {
  StateMachine,
  StateMachineType,
  Succeed,
  LogLevel,
  TaskInput,
  JsonPath,
} from 'aws-cdk-lib/aws-stepfunctions';
import { Construct } from 'constructs';
import { IFunction } from 'aws-cdk-lib/aws-lambda';
import { LambdaInvoke } from 'aws-cdk-lib/aws-stepfunctions-tasks';
import { Duration } from 'aws-cdk-lib';
import StepFunctionsLogGroup from '../CloudWatch/StepFunctionsLogs';

interface CreateUserStepsProps {
  createUser: IFunction;
  assignUser: IFunction;
  createUserTelemetry: IFunction;
}

class CreateUserSteps extends Construct {
  public readonly state: StateMachine;

  constructor(scope: Construct, id: string, props: CreateUserStepsProps) {
    super(scope, id);

    const createUserInDBJob = new LambdaInvoke(this, 'CreateUserInDBJob', {
      lambdaFunction: props.createUser,
      resultPath: '$.user',
    });

    const assignUserToGroupJob = new LambdaInvoke(
      this,
      'AssignUserToGroupJob',
      {
        lambdaFunction: props.assignUser,
        resultPath: '$.cognitoGroup',
      }
    );

    const createUserTelemetry = new LambdaInvoke(this, 'CreateUserTelemetry', {
      lambdaFunction: props.createUserTelemetry,
      resultPath: JsonPath.DISCARD,
      payload: TaskInput.fromObject({
        arguments: { user: JsonPath.stringAt('$.user.Payload') },
      }),
    });

    const succeed = new Succeed(scope, 'User Created', {
      outputPath: '$.user',
    });

    const definition = createUserInDBJob
      .next(assignUserToGroupJob)
      .next(
        createUserTelemetry.addCatch(succeed, {
          resultPath: JsonPath.DISCARD,
        })
      )
      .next(succeed);

    const logGroup = new StepFunctionsLogGroup(this, 'CreateUserStepsGroup');

    this.state = new StateMachine(this, 'CreateUserStateMachine', {
      definition,
      timeout: Duration.minutes(5),
      stateMachineType: StateMachineType.STANDARD,
      logs: {
        destination: logGroup,
        level: LogLevel.ALL,
      },
    });
  }
}

export default CreateUserSteps;
