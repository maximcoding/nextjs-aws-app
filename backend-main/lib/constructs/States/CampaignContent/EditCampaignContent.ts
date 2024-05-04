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
import StepFunctionsLogGroup from '../../CloudWatch/StepFunctionsLogs';

interface EditCampaignContentProps {
  getStoredSocialContent: IFunction;
  triggerUpdateCampaignContent: IFunction;
}

class EditCampaignContentSteps extends Construct {
  public readonly state: StateMachine;

  constructor(scope: Construct, id: string, props: EditCampaignContentProps) {
    super(scope, id);

    const getSocialContent = new LambdaInvoke(this, 'GetSocialContent', {
      lambdaFunction: props.getStoredSocialContent,
      resultPath: '$.socialContent',
      payload: TaskInput.fromObject({
        arguments: {
          contentRemoteIds: JsonPath.stringAt('$.input.contentRemoteIds'),
          groupId: JsonPath.stringAt('$.input.groupId'),
        },
      }),
    });

    const triggerUpdateCampaignContent = new LambdaInvoke(
      this,
      'triggerUpdateCampaignContent',
      {
        lambdaFunction: props.triggerUpdateCampaignContent,
        resultPath: '$.campaignContent',
        payload: TaskInput.fromObject({
          arguments: {
            socialContent: JsonPath.stringAt('$.socialContent.Payload'),
            campaignId: JsonPath.stringAt('$.input.campaignId'),
            groupId: JsonPath.stringAt('$.input.groupId'),
          },
        }),
      }
    );

    const definition = getSocialContent.next(triggerUpdateCampaignContent).next(
      new Succeed(scope, 'EditCampaignSuccess', {
        outputPath: '$.campaignContent.Payload',
      })
    );

    const logGroup = new StepFunctionsLogGroup(this, 'EditCampaignContentLogs');

    this.state = new StateMachine(this, 'EditCampaignContentStateMachine', {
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

export default EditCampaignContentSteps;
