import {
  StateMachine,
  StateMachineType,
  LogLevel,
  TaskInput,
  JsonPath,
  IStateMachine,
  Parallel,
  Pass,
  Map,
} from 'aws-cdk-lib/aws-stepfunctions';
import { Construct } from 'constructs';
import { IFunction } from 'aws-cdk-lib/aws-lambda';
import {
  LambdaInvoke,
  StepFunctionsStartExecution,
} from 'aws-cdk-lib/aws-stepfunctions-tasks';
import { Duration } from 'aws-cdk-lib';
import StepFunctionsLogGroup from '../../CloudWatch/StepFunctionsLogs';

interface UpdateGroupCampaignsProps {
  getLatestSocialContentForGroup: IFunction;
  getCampaignsBy: IFunction;
  updateCampaignContent: IStateMachine;
}

class UpdateGroupCampaignsSteps extends Construct {
  public readonly state: StateMachine;

  constructor(scope: Construct, id: string, props: UpdateGroupCampaignsProps) {
    super(scope, id);

    const getLatestSocialContentForGroup = new LambdaInvoke(
      this,
      'getLatestSocialContentForGroup',
      {
        lambdaFunction: props.getLatestSocialContentForGroup,
        payload: TaskInput.fromObject({
          arguments: {
            group: JsonPath.stringAt('$.input.group'),
          },
        }),
      }
    );

    const getCampaignsBy = new LambdaInvoke(this, 'getCampaignsBy', {
      lambdaFunction: props.getCampaignsBy,
      payload: TaskInput.fromObject({
        arguments: {
          groupId: JsonPath.stringAt('$.input.group.id'),
        },
      }),
    });

    const updateCampaignContent = new StepFunctionsStartExecution(
      this,
      'UpdateCampaignContent',
      {
        stateMachine: props.updateCampaignContent,
        input: TaskInput.fromObject({
          input: {
            campaignId: JsonPath.stringAt('$.campaign.id'),
            socialContent: JsonPath.stringAt('$.socialContent'),
          },
        }),
      }
    );

    const mapThroughCampaigns = new Map(this, 'Map through campaigns', {
      itemsPath: '$.campaigns.Payload',
      parameters: {
        'campaign.$': '$$.Map.Item.Value',
        'socialContent.$': '$.socialContent.Payload',
      },
    }).iterator(updateCampaignContent);

    const definition = new Parallel(this, 'Get Data', {
      resultPath: '$.data',
    })
      .branch(getCampaignsBy)
      .branch(getLatestSocialContentForGroup)
      .next(
        new Pass(this, 'Restructurize state', {
          parameters: {
            'input.$': '$.input',
            'campaigns.$': '$.data[0]',
            'socialContent.$': '$.data[1]',
          },
        })
      )
      .next(mapThroughCampaigns);

    const logGroup = new StepFunctionsLogGroup(
      this,
      'UpdateGroupCampaignsLogs'
    );

    this.state = new StateMachine(this, 'UpdateGroupCampaignsStateMachine', {
      definition,
      timeout: Duration.hours(1),
      stateMachineType: StateMachineType.STANDARD,
      logs: {
        destination: logGroup,
        level: LogLevel.ALL,
      },
    });
  }
}

export default UpdateGroupCampaignsSteps;
