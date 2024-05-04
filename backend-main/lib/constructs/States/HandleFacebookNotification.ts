import {
  StateMachine,
  StateMachineType,
  Succeed,
  LogLevel,
  TaskInput,
  JsonPath,
  IStateMachine,
  Map,
} from 'aws-cdk-lib/aws-stepfunctions';
import { Construct } from 'constructs';
import { Duration } from 'aws-cdk-lib';
import { IFunction } from 'aws-cdk-lib/aws-lambda';
import {
  LambdaInvoke,
  StepFunctionsStartExecution,
} from 'aws-cdk-lib/aws-stepfunctions-tasks';
import StepFunctionsLogGroup from '../CloudWatch/StepFunctionsLogs';

interface HandleFacebookNotificationProps {
  getGroupsBy: IFunction;
  updateGroupCampaigns: IStateMachine;
}

class HandleFacebookNotification extends Construct {
  public readonly state: StateMachine;

  constructor(
    scope: Construct,
    id: string,
    props: HandleFacebookNotificationProps
  ) {
    super(scope, id);

    const getGroupsBy = new LambdaInvoke(this, 'getGroupsBy', {
      lambdaFunction: props.getGroupsBy,
      resultPath: '$.groups',
      payload: TaskInput.fromObject({
        arguments: {
          pageId: JsonPath.stringAt('$.input.pageId'),
        },
      }),
    });

    const updateGroupCampaigns = new StepFunctionsStartExecution(
      this,
      'updateGroupCampaigns',
      {
        stateMachine: props.updateGroupCampaigns,
        input: TaskInput.fromObject({
          input: {
            group: JsonPath.stringAt('$.group'),
          },
        }),
      }
    );

    const logGroup = new StepFunctionsLogGroup(
      this,
      'HandleFacebookNotification'
    );

    const mapThroughGroups = new Map(this, 'Iterate through groups', {
      maxConcurrency: 10,
      itemsPath: JsonPath.stringAt('$.groups.Payload'),
      parameters: {
        'group.$': '$$.Map.Item.Value',
      },
    }).iterator(updateGroupCampaigns);

    const definition = getGroupsBy
      .next(mapThroughGroups)
      .next(new Succeed(this, 'End'));

    this.state = new StateMachine(
      this,
      'HandleFacebookNotificationStateMachine',
      {
        definition,
        timeout: Duration.minutes(5),
        stateMachineType: StateMachineType.EXPRESS,
        logs: {
          destination: logGroup,
          level: LogLevel.ALL,
        },
      }
    );
  }
}

export default HandleFacebookNotification;
