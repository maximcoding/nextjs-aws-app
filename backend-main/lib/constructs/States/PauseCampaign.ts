import {
  StateMachine,
  StateMachineType,
  Succeed,
  LogLevel,
  TaskInput,
  JsonPath,
  Choice,
  Condition,
  Pass,
} from 'aws-cdk-lib/aws-stepfunctions';
import { Construct } from 'constructs';
import { IFunction } from 'aws-cdk-lib/aws-lambda';
import { LambdaInvoke } from 'aws-cdk-lib/aws-stepfunctions-tasks';
import { Duration } from 'aws-cdk-lib';
import StepFunctionsLogGroup from '../CloudWatch/StepFunctionsLogs';

interface PauseCampaignProps {
  getCampaign: IFunction;
  pauseFacebookCampaign: IFunction;
  cancelStripeSubscription: IFunction;
  updateCampaign: IFunction;
}

class PauseCampaign extends Construct {
  public readonly state: StateMachine;

  constructor(scope: Construct, id: string, props: PauseCampaignProps) {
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

    const pauseFacebookCampaign = new LambdaInvoke(
      this,
      'PauseFacebookCampaign',
      {
        lambdaFunction: props.pauseFacebookCampaign,
        payload: TaskInput.fromObject({
          arguments: {
            campaign: JsonPath.stringAt('$.campaign.Payload'),
          },
        }),
        resultPath: '$.pauseFacebookCampaignResult',
      }
    );

    const cancelStripeSubscription = new LambdaInvoke(
      this,
      'CancelStripeSubscription',
      {
        lambdaFunction: props.cancelStripeSubscription,
        resultPath: '$.cancelSubscriptionResult',
        payload: TaskInput.fromObject({
          subscriptionId: {
            Payload: JsonPath.stringAt('$.campaign.Payload.paymentId'),
          },
        }),
      }
    );

    const updateCampaignStatus = new LambdaInvoke(
      this,
      'UpdateCampaignStatus',
      {
        lambdaFunction: props.updateCampaign,
        resultPath: '$.campaign',
        payload: TaskInput.fromObject({
          arguments: {
            id: JsonPath.stringAt('$.campaign.Payload.id'),
            status: 'paused',
          },
        }),
      }
    );

    const logGroup = new StepFunctionsLogGroup(this, 'PauseCampaignLogs');

    const definition = getCampaign
      .next(pauseFacebookCampaign)
      .next(
        new Choice(this, 'Has payment?')
          .when(
            Condition.isNotNull('$.campaign.Payload.paymentId'),
            cancelStripeSubscription
          )
          .otherwise(new Pass(this, 'No payment set. Skipped.'))
          .afterwards()
      )
      .next(updateCampaignStatus)
      .next(
        new Succeed(this, 'End', {
          outputPath: '$.campaign.Payload',
        })
      );

    this.state = new StateMachine(this, 'PauseCampaignStateMachine', {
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

export default PauseCampaign;
