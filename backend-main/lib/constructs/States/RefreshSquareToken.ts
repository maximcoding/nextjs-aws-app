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
import StepFunctionsLogGroup from '../CloudWatch/StepFunctionsLogs';
import { Duration } from 'aws-cdk-lib';

interface RefreshSquareTokenStepsProps {
  refreshToken: IFunction;
  updatePos: IFunction;
}

/**
 * Refresh Square POS access token
 *
 * Required input:
 *  - refreshToken: string
 *  - storeId: string
 */
class RefreshSquareTokenSteps extends Construct {
  public readonly state: StateMachine;

  constructor(
    scope: Construct,
    id: string,
    props: RefreshSquareTokenStepsProps
  ) {
    super(scope, id);

    const refreshTokenStep = new LambdaInvoke(this, 'RefreshTokenStep', {
      lambdaFunction: props.refreshToken,
      resultPath: '$.newToken',
      payload: TaskInput.fromObject({
        arguments: {
          refreshToken: JsonPath.stringAt('$.input.refreshToken'),
        },
      }),
    });

    const updatePosStep = new LambdaInvoke(this, 'UpdatePosStep', {
      lambdaFunction: props.updatePos,
      resultPath: '$.updatedPos',
      payload: TaskInput.fromObject({
        arguments: {
          storeId: JsonPath.stringAt('$.input.storeId'),
          posData: {
            accessToken: JsonPath.stringAt('$.newToken.Payload.accessToken'),
            expiresAt: JsonPath.stringAt('$.newToken.Payload.expiresAt'),
          },
        },
      }),
    });

    const definition = refreshTokenStep.next(updatePosStep).next(
      new Succeed(this, 'Access token refreshed', {
        outputPath: '$.updatedPos',
      })
    );

    const logGroup = new StepFunctionsLogGroup(
      this,
      'RefreshSquareTokenStepsGroup'
    );

    this.state = new StateMachine(this, 'RefreshSquareTokenStateMachine', {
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

export default RefreshSquareTokenSteps;
