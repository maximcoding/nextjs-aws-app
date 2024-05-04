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

/**
 * Refresh Square POS access token
 *
 * Required input:
 *  - campaignId: string
 *  - cognitoId: string
 *  - priceId: string
 */

interface EditCampaignBudgetProps {
  getCampaign: IFunction;
  getUser: IFunction;
  getBudgetOption: IFunction;
  updateSubscription: IFunction;
  updateCampaign: IFunction;
}

class EditCampaignBudgetSteps extends Construct {
  public readonly state: StateMachine;

  constructor(scope: Construct, id: string, props: EditCampaignBudgetProps) {
    super(scope, id);

    const getCampaign = new LambdaInvoke(this, 'GetCampaign', {
      lambdaFunction: props.getCampaign,
      payload: TaskInput.fromObject({
        arguments: {
          campaignId: JsonPath.stringAt('$.input.campaignId'),
        },
      }),
    });

    const getBudgetOption = new LambdaInvoke(this, 'GetBudgetOption', {
      lambdaFunction: props.getBudgetOption,
      payload: TaskInput.fromObject({
        arguments: {
          priceId: JsonPath.stringAt('$.input.priceId'),
        },
      }),
    });

    const updateSubscription = new LambdaInvoke(this, 'updateSubscription', {
      lambdaFunction: props.updateSubscription,
      resultPath: '$.updateSubscriptionResult',
      payload: TaskInput.fromObject({
        arguments: {
          campaign: JsonPath.stringAt('$.campaign.Payload'),
          priceId: JsonPath.stringAt('$.budgetOption.Payload.id'),
        },
      }),
    });

    const updateCampaign = new LambdaInvoke(this, 'updateCampaign', {
      lambdaFunction: props.updateCampaign,
      resultPath: '$.campaign',
      payload: TaskInput.fromObject({
        arguments: {
          id: JsonPath.stringAt('$.input.campaignId'),
          budget: JsonPath.stringAt('$.budgetOption.Payload.value'),
        },
      }),
    });

    const definition = new Parallel(this, 'GetData', {
      resultPath: '$.data',
    })
      .branch(getCampaign)
      .branch(getBudgetOption)
      .next(
        new Pass(this, 'Restructure State', {
          parameters: {
            'input.$': '$.input',
            'campaign.$': '$.data[0]',
            'budgetOption.$': '$.data[1]',
          },
        })
      )
      .next(updateSubscription)
      .next(updateCampaign)
      .next(
        new Succeed(scope, 'EditCampaignBudgetSuccess', {
          outputPath: '$.campaign.Payload',
        })
      );

    const logGroup = new StepFunctionsLogGroup(this, 'EditCampaignBudgetLogs');

    this.state = new StateMachine(this, 'EditCampaignBudgetStateMachine', {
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

export default EditCampaignBudgetSteps;
