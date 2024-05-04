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
import { Duration } from 'aws-cdk-lib';
import { IFunction } from 'aws-cdk-lib/aws-lambda';
import { LambdaInvoke } from 'aws-cdk-lib/aws-stepfunctions-tasks';
import StepFunctionsLogGroup from '../CloudWatch/StepFunctionsLogs';

interface HandleStripeNotificationProps {
  getCampaignBy: IFunction;
  pauseCampaign: IFunction;
  adjustCampaignBudget: IFunction;
  updateCampaign: IFunction;
  subscriptionCreated: IFunction;
  extendAdSets: IFunction;
}

class HandleStripeNotification extends Construct {
  public readonly state: StateMachine;

  constructor(
    scope: Construct,
    id: string,
    props: HandleStripeNotificationProps
  ) {
    super(scope, id);

    const getCampaignByPaymentId = new LambdaInvoke(
      this,
      'GetCampaignByPaymentId',
      {
        lambdaFunction: props.getCampaignBy,
        resultPath: '$.campaign',
        payload: TaskInput.fromObject({
          getCampaign: {
            Payload: {
              paymentId: JsonPath.stringAt('$.input.paymentId'),
            },
          },
        }),
      }
    );

    const pauseCampaign = new LambdaInvoke(this, 'pauseCampaign', {
      lambdaFunction: props.pauseCampaign,
      resultPath: '$.pauseCampaignResult',
      payload: TaskInput.fromObject({
        arguments: {
          campaignId: JsonPath.stringAt('$.campaign.Payload.id'),
        },
      }),
    });

    const adjustCampaignBudget = new LambdaInvoke(
      this,
      'adjustCampaignBudget',
      {
        lambdaFunction: props.adjustCampaignBudget,
        resultPath: '$.adjustCampaignBudgetResult',
        payload: TaskInput.fromObject({
          arguments: {
            campaign: JsonPath.stringAt('$.campaign.Payload'),
            serviceFee: JsonPath.stringAt('$.input.serviceFee'),
            budget: JsonPath.stringAt('$.input.budget'),
          },
        }),
      }
    );

    const updatePaymentStatusAsActive = new LambdaInvoke(
      this,
      'Update Payment Status As Active',
      {
        lambdaFunction: props.updateCampaign,
        resultPath: JsonPath.DISCARD,
        payload: TaskInput.fromObject({
          arguments: {
            id: JsonPath.stringAt('$.campaign.Payload.id'),
            paymentStatus: 'done',
          },
        }),
      }
    );

    const updatePaymentStatusAsFailed = new LambdaInvoke(
      this,
      'Update Payment Status As Failed',
      {
        lambdaFunction: props.updateCampaign,
        resultPath: JsonPath.DISCARD,
        payload: TaskInput.fromObject({
          arguments: {
            id: JsonPath.stringAt('$.campaign.Payload.id'),
            paymentStatus: 'failed',
          },
        }),
      }
    );

    const subscriptionCreated = new LambdaInvoke(this, 'Send info to zapier', {
      lambdaFunction: props.subscriptionCreated,
      resultPath: JsonPath.DISCARD,
      payload: TaskInput.fromObject({
        arguments: {
          campaign: JsonPath.stringAt('$.campaign.Payload'),
          serviceFee: JsonPath.stringAt('$.input.serviceFee'),
          budget: JsonPath.stringAt('$.input.budget'),
          status: JsonPath.stringAt('$.input.status'),
          subscriptionId: JsonPath.stringAt('$.input.paymentId'),
        },
      }),
    });

    const extendFacebookAdSets = new LambdaInvoke(this, 'Extend FB Ad Sets', {
      lambdaFunction: props.extendAdSets,
      resultPath: JsonPath.DISCARD,
      payload: TaskInput.fromObject({
        arguments: {
          campaign: JsonPath.stringAt('$.campaign.Payload'),
        },
      }),
    });

    const logGroup = new StepFunctionsLogGroup(
      this,
      'HandleStripeNotificationLogs'
    );

    const succeed = new Succeed(this, 'End', {
      outputPath: '$.campaign.Payload',
    });

    const definition = getCampaignByPaymentId
      .next(
        new Choice(this, 'Is campaign ready?')
          .when(
            Condition.stringEquals('$.campaign.Payload.status', 'processing'),
            new Pass(this, 'Campaign is still processing. Skipping.')
          )
          .otherwise(
            new Choice(this, 'Payment status?')
              .when(
                Condition.stringEquals('$.input.status', 'paid'),
                updatePaymentStatusAsActive
                  .next(adjustCampaignBudget)
                  .next(extendFacebookAdSets)
              )
              .when(
                Condition.stringEquals('$.input.status', 'open'),
                new Pass(this, 'Still awaiting payment. Skipping')
              )
              .otherwise(pauseCampaign.next(updatePaymentStatusAsFailed))
              .afterwards()
          )
          .afterwards()
      )
      .next(
        subscriptionCreated.addCatch(succeed, {
          resultPath: JsonPath.DISCARD,
        })
      )
      .next(succeed);

    this.state = new StateMachine(
      this,
      'HandleStripeNotificationStateMachine',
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

export default HandleStripeNotification;
