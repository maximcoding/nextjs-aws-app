import {
  Choice,
  Condition,
  StateMachine,
  StateMachineType,
  Succeed,
  LogLevel,
  TaskInput,
  JsonPath,
  Parallel,
  Pass,
} from 'aws-cdk-lib/aws-stepfunctions';
import { Construct } from 'constructs';
import { IFunction } from 'aws-cdk-lib/aws-lambda';
import { LambdaInvoke } from 'aws-cdk-lib/aws-stepfunctions-tasks';
import { Duration } from 'aws-cdk-lib';
import StepFunctionsLogGroup from '../CloudWatch/StepFunctionsLogs';

interface AddInstagramTokenStepsProps {
  connectToInstagram: IFunction;
  createGroup: IFunction;
  getGroup: IFunction;
  saveSocial: IFunction;
}

class AddInstagramTokenSteps extends Construct {
  public readonly state: StateMachine;

  constructor(
    scope: Construct,
    id: string,
    props: AddInstagramTokenStepsProps
  ) {
    super(scope, id);

    const connectToInstagram = new LambdaInvoke(this, 'ConnectToInstagram', {
      lambdaFunction: props.connectToInstagram,
      inputPath: '$',
      payload: TaskInput.fromObject({
        arguments: {
          shortLivedAccessToken: JsonPath.stringAt(
            '$.input.shortLivedAccessToken'
          ),
          userId: JsonPath.stringAt('$.input.appScopedUserId'),
        },
      }),
    });

    const createGroup = new LambdaInvoke(this, 'CreateGroup', {
      lambdaFunction: props.createGroup,
      inputPath: '$',
    });

    const getGroup = new LambdaInvoke(this, 'GetGroup', {
      lambdaFunction: props.getGroup,
      inputPath: '$',
    });

    const getUpdatedGroup = new LambdaInvoke(this, 'GetUpdatedGroup', {
      lambdaFunction: props.getGroup,
      resultPath: '$.updatedGroup',
      inputPath: '$',
      payload: TaskInput.fromObject({
        input: {
          groupId: JsonPath.stringAt('$.group.Payload.id'),
        },
      }),
    });

    const saveInstagramPage = new LambdaInvoke(this, 'SaveInstagramPage', {
      lambdaFunction: props.saveSocial,
      inputPath: '$',
      resultPath: '$.saveSocial',
      payload: TaskInput.fromObject({
        arguments: {
          groupId: JsonPath.stringAt('$.group.Payload.id'),
          social: JsonPath.stringAt('$.social.Payload'),
        },
      }),
    });

    const definition = new Parallel(
      this,
      'Fetch connection data and prepare group',
      { resultPath: '$.data' }
    )
      .branch(connectToInstagram)
      .branch(
        new Choice(this, 'Is group specified?', {
          inputPath: '$',
        })
          .when(Condition.isNotNull('$.input.groupId'), getGroup)
          .when(Condition.isNull('$.input.groupId'), createGroup)
          .afterwards()
      )
      .next(
        new Pass(this, 'Restructure State', {
          parameters: {
            'input.$': '$.input',
            'social.$': '$.data[0]',
            'group.$': '$.data[1]',
          },
        })
      )
      .next(saveInstagramPage)
      .next(getUpdatedGroup)
      .next(
        new Succeed(this, 'Token added', {
          outputPath: '$.updatedGroup',
        })
      );

    const logGroup = new StepFunctionsLogGroup(
      this,
      'AddInstagramTokenStepsGroup'
    );

    this.state = new StateMachine(this, 'AddInstagramTokenStateMachine', {
      definition,
      timeout: Duration.minutes(5),
      stateMachineType: StateMachineType.EXPRESS,
      logs: {
        destination: logGroup,
        level: LogLevel.ALL,
      },
    });
  }
}

export default AddInstagramTokenSteps;
