import { IFunction } from 'aws-cdk-lib/aws-lambda';
import { Construct } from 'constructs';
import {
  Chain,
  Choice,
  Condition,
  IntegrationPattern,
  JsonPath,
  LogLevel,
  StateMachine,
  StateMachineType,
  Succeed,
  TaskInput,
} from 'aws-cdk-lib/aws-stepfunctions';
import {
  LambdaInvoke,
  StepFunctionsStartExecution,
} from 'aws-cdk-lib/aws-stepfunctions-tasks';
import StepFunctionsLogGroup from '../../CloudWatch/StepFunctionsLogs';
import { Duration } from 'aws-cdk-lib';

interface HandleCloverUpdatedNotificationStepsProps {
  createCloverConsumerState: StateMachine;
  updateOrder: IFunction;
}

/**
 * Handles updating existing orders by adding customers and changing conversions if necessary
 *
 * Input:
 *  - cloverOrder
 *  - order
 *  - store
 *  - merchantId
 */
class HandleCloverUpdatedNotificationSteps extends Construct {
  public readonly state: StateMachine;

  constructor(
    scope: Construct,
    id: string,
    props: HandleCloverUpdatedNotificationStepsProps
  ) {
    super(scope, id);

    const startCreateCloverConsumerStep = new StepFunctionsStartExecution(
      this,
      'StartCreateConsumerStep',
      {
        stateMachine: props.createCloverConsumerState,
        integrationPattern: IntegrationPattern.RUN_JOB,
        resultPath: '$.consumer',
        resultSelector: {
          'Payload.$': '$.Output.Payload',
        },
        input: TaskInput.fromObject({
          input: {
            store: JsonPath.stringAt('$.input.store'),
            cloverOrder: JsonPath.stringAt('$.input.cloverOrder'),
            merchantId: JsonPath.stringAt('$.input.merchantId'),
          },
        }),
      }
    );

    const updateOrder = new LambdaInvoke(this, 'UpdateOrder', {
      lambdaFunction: props.updateOrder,
      resultPath: '$.order',
      payload: TaskInput.fromObject({
        arguments: {
          order: JsonPath.stringAt('$.input.order'),
          data: {
            consumerId: JsonPath.stringAt('$.consumer.Payload.id'),
          },
        },
      }),
    });

    const definition = Chain.start(
      new Choice(this, 'Is remote customer ID present?')
        .when(
          Condition.and(
            Condition.isPresent('$.input.cloverOrder.remoteConsumerId'),
            Condition.isNotNull('$.input.cloverOrder.remoteConsumerId')
          ),
          startCreateCloverConsumerStep
        )
        .otherwise(new Succeed(this, 'Remote customer ID not present'))
        .afterwards()
    )
      .next(
        new Choice(this, 'Was consumer created?')
          .when(
            Condition.and(
              Condition.isPresent('$.consumer.Payload'),
              Condition.isNotNull('$.consumer.Payload')
            ),
            updateOrder
          )
          .otherwise(new Succeed(this, 'Order not updated - missing customer'))
          .afterwards()
      )
      .next(new Succeed(this, 'Clover event handled'));

    const logGroup = new StepFunctionsLogGroup(
      this,
      'HandleCloverUpdatedNotificationStepsGroup'
    );

    this.state = new StateMachine(
      this,
      'HandleCloverUpdatedNotificationStateMachine',
      {
        definition,
        timeout: Duration.minutes(15),
        stateMachineType: StateMachineType.STANDARD,
        logs: {
          destination: logGroup,
          level: LogLevel.ALL,
        },
      }
    );
  }
}

export default HandleCloverUpdatedNotificationSteps;
