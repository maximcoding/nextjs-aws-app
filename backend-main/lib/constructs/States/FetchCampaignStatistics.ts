import {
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

interface FetchCampaignStatisticsProps {
  getCampaign: IFunction;
  fetchAudienceStatistics: IFunction;
  fetchSummaries: IFunction;
  getCommercialStatistics: IFunction;
  saveCampaignStatistics: IFunction;
}

class FetchCampaignStatisticsSteps extends Construct {
  public readonly state: StateMachine;

  constructor(
    scope: Construct,
    id: string,
    props: FetchCampaignStatisticsProps
  ) {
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

    const fetchAudienceStatistics = new LambdaInvoke(
      this,
      'FetchFacebookAudienceStatistics',
      {
        lambdaFunction: props.fetchAudienceStatistics,
        payload: TaskInput.fromObject({
          arguments: {
            campaign: JsonPath.stringAt('$.campaign.Payload'),
            date: JsonPath.stringAt('$.input.date'),
          },
        }),
      }
    );

    const fetchSummaries = new LambdaInvoke(this, 'FetchFacebookSummaries', {
      lambdaFunction: props.fetchSummaries,
      payload: TaskInput.fromObject({
        arguments: {
          campaign: JsonPath.stringAt('$.campaign.Payload'),
          date: JsonPath.stringAt('$.input.date'),
        },
      }),
    });

    const getCommercialStatistics = new LambdaInvoke(
      this,
      'GetCommercialStatistics',
      {
        lambdaFunction: props.getCommercialStatistics,
        payload: TaskInput.fromObject({
          arguments: {
            campaign: JsonPath.stringAt('$.campaign.Payload'),
            date: JsonPath.stringAt('$.input.date'),
          },
        }),
      }
    );

    const saveCampaignStatistics = new LambdaInvoke(
      this,
      'SaveCampaignStatistics',
      {
        lambdaFunction: props.saveCampaignStatistics,
        resultPath: '$.campaignStatistics',
        payload: TaskInput.fromObject({
          arguments: {
            commercialStatistics: JsonPath.stringAt(
              '$.commercialStatistics.Payload'
            ),
            socialStatistics: JsonPath.stringAt('$.socialStatistics.Payload'),
            summaries: JsonPath.stringAt('$.summaries.Payload'),
          },
        }),
      }
    );

    const definition = getCampaign
      .next(
        new Parallel(this, 'Get Statistics', { resultPath: '$.data' })
          .branch(fetchAudienceStatistics)
          .branch(getCommercialStatistics)
          .branch(fetchSummaries)
          .next(
            new Pass(this, 'Restructurize State', {
              parameters: {
                'input.$': '$.input',
                'socialStatistics.$': '$.data[0]',
                'commercialStatistics.$': '$.data[1]',
                'summaries.$': '$.data[2]',
              },
            })
          )
      )
      .next(saveCampaignStatistics)
      .next(
        new Succeed(this, 'Campaign statistics saved', {
          outputPath: '$',
        })
      );

    const logGroup = new StepFunctionsLogGroup(
      this,
      'FetchCampaignStatisticsStepsGroup'
    );

    this.state = new StateMachine(this, 'FetchCampaignStatisticsStateMachine', {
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

export default FetchCampaignStatisticsSteps;
