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

interface UpdateCampaignContentProps {
  getCampaign: IFunction;
  editCampaignContent: IFunction;
  updateAds: IFunction;
  getCampaignContent: IFunction;
  contentSelectedTelemetry: IFunction;
}

/**
 * Input:
 * - socialContent <SocialContent[]>
 * - campaignId <int>
 */
class UpdateCampaignContentSteps extends Construct {
  public readonly state: StateMachine;

  constructor(scope: Construct, id: string, props: UpdateCampaignContentProps) {
    super(scope, id);

    const getCampaign = new LambdaInvoke(this, 'GetCampaign', {
      lambdaFunction: props.getCampaign,
      resultPath: '$.campaign',
      payload: TaskInput.fromObject({
        arguments: {
          campaignId: JsonPath.stringAt('$.input.campaignId'),
        },
      }),
    });

    const editCampaignContent = new LambdaInvoke(this, 'EditCampaignContent', {
      lambdaFunction: props.editCampaignContent,
      resultPath: '$.adsUpdate',
      payload: TaskInput.fromObject({
        arguments: {
          campaign: JsonPath.stringAt('$.campaign.Payload'),
          socialContent: JsonPath.stringAt('$.input.socialContent'),
        },
      }),
    });

    const updateAds = new LambdaInvoke(this, 'UpdateAds', {
      lambdaFunction: props.updateAds,
      resultPath: '$.updateAds',
      payload: TaskInput.fromObject({
        arguments: JsonPath.stringAt('$.adsUpdate.Payload'),
      }),
    });

    const getCampaignContent = new LambdaInvoke(this, 'getCampaignContent', {
      lambdaFunction: props.getCampaignContent,
      resultPath: '$.campaignContent',
      payload: TaskInput.fromObject({
        arguments: {
          campaignId: JsonPath.stringAt('$.input.campaignId'),
        },
      }),
    });

    const sendTelemetry = new LambdaInvoke(this, 'send info to telemetry', {
      lambdaFunction: props.contentSelectedTelemetry,
      resultPath: JsonPath.DISCARD,
      payload: TaskInput.fromObject({
        arguments: {
          groupId: JsonPath.stringAt('$.input.groupId'),
          posts: JsonPath.stringAt('$.input.socialContent'),
        },
      }),
    });

    const succeed = new Succeed(scope, 'Campaign updated sucessfully', {
      outputPath: '$.campaignContent.Payload',
    });

    const definition = getCampaign
      .next(editCampaignContent)
      .next(updateAds)
      .next(getCampaignContent)
      .next(
        sendTelemetry.addCatch(succeed, {
          resultPath: JsonPath.DISCARD,
        })
      )
      .next(succeed);

    const logGroup = new StepFunctionsLogGroup(
      this,
      'UpdateCampaignContentLogs'
    );

    this.state = new StateMachine(this, 'UpdateCampaignContentStateMachine', {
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

export default UpdateCampaignContentSteps;
