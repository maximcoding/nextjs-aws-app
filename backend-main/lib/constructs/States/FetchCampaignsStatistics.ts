import {
  StateMachine,
  StateMachineType,
  Succeed,
  LogLevel,
  TaskInput,
  JsonPath,
  Map,
  Choice,
  Condition,
} from 'aws-cdk-lib/aws-stepfunctions';
import { Construct } from 'constructs';
import { IFunction } from 'aws-cdk-lib/aws-lambda';
import {
  LambdaInvoke,
  StepFunctionsStartExecution,
} from 'aws-cdk-lib/aws-stepfunctions-tasks';
import { Duration } from 'aws-cdk-lib';
import StepFunctionsLogGroup from '../CloudWatch/StepFunctionsLogs';

interface FetchCampaignStatisticsProps {
  getCampaignsBy: IFunction;
  getStatisticsDate: IFunction;
  fetchCampaignStatisticsState: StateMachine;
}

/**
 * Generates statistics for given date - triggered by EventBridge
 * - uses Execution Time for statistics date
 * Supports manual generation for passed date
 * - input:
 *  - generateDate
 */
class FetchCampaignStatisticsSteps extends Construct {
  public readonly state: StateMachine;

  constructor(
    scope: Construct,
    id: string,
    props: FetchCampaignStatisticsProps
  ) {
    super(scope, id);

    const getActiveCampaigns = new LambdaInvoke(this, 'GetActiveCampaigns', {
      lambdaFunction: props.getCampaignsBy,
      payload: TaskInput.fromObject({
        arguments: {
          status: 'active',
        },
      }),
      resultPath: '$.campaigns',
    });

    const getStatisticsDateFromExecutionDate = new LambdaInvoke(
      this,
      'GetStatisticsDateFromExecutionDate',
      {
        lambdaFunction: props.getStatisticsDate,
        resultPath: '$.date',
        payload: TaskInput.fromObject({
          arguments: {
            executionDate: JsonPath.stringAt('$$.Execution.StartTime'),
          },
        }),
      }
    );

    const getManualStatisticsDate = new LambdaInvoke(
      this,
      'GetManualStatisticsDate',
      {
        lambdaFunction: props.getStatisticsDate,
        resultPath: '$.date',
        payload: TaskInput.fromObject({
          arguments: {
            manualGenerationDate: JsonPath.stringAt('$.input.generateDate'),
          },
        }),
      }
    );

    const getStatisticsDate = new Choice(
      this,
      'Is manually generating statistics?',
      { inputPath: '$' }
    )
      .when(
        Condition.and(
          Condition.isPresent('$.input'),
          Condition.isPresent('$.input.generateDate'),
          Condition.isString('$.input.generateDate')
        ),
        getManualStatisticsDate
      )
      .otherwise(getStatisticsDateFromExecutionDate)
      .afterwards();

    const startGetCampaignStatistic = new StepFunctionsStartExecution(
      this,
      'StartFetchCampaignStatistic',
      {
        stateMachine: props.fetchCampaignStatisticsState,
        input: TaskInput.fromObject({
          input: {
            campaignId: JsonPath.stringAt('$.campaignId'),
            date: JsonPath.stringAt('$.date'),
          },
        }),
      }
    );

    const mapThroughCampaigns = new Map(this, 'Iterate through Campaigns', {
      maxConcurrency: 10,
      itemsPath: JsonPath.stringAt('$.campaigns.Payload'),
      parameters: {
        'date.$': '$.date.Payload',
        'campaignId.$': '$$.Map.Item.Value.id',
      },
    }).iterator(startGetCampaignStatistic);

    const definition = getActiveCampaigns
      .next(getStatisticsDate)
      .next(mapThroughCampaigns)
      .next(
        new Succeed(this, 'Fetch campaign statistics triggered', {
          outputPath: '$',
        })
      );

    const logGroup = new StepFunctionsLogGroup(
      this,
      'FetchCampaignsStatisticsStepsGroup'
    );

    this.state = new StateMachine(
      this,
      'FetchCampaignsStatisticsStateMachine',
      {
        definition,
        timeout: Duration.hours(1),
        stateMachineType: StateMachineType.STANDARD,
        logs: {
          destination: logGroup,
          level: LogLevel.ALL,
        },
      }
    );
  }
}

export default FetchCampaignStatisticsSteps;
