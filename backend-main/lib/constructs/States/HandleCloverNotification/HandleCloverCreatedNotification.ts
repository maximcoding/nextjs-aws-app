import { Construct } from 'constructs';
import {
  Chain,
  Choice,
  Condition,
  IntegrationPattern,
  JsonPath,
  LogLevel,
  Pass,
  Result,
  StateMachine,
  StateMachineType,
  Succeed,
  TaskInput,
} from 'aws-cdk-lib/aws-stepfunctions';
import { IFunction } from 'aws-cdk-lib/aws-lambda';
import {
  LambdaInvoke,
  StepFunctionsStartExecution,
} from 'aws-cdk-lib/aws-stepfunctions-tasks';
import StepFunctionsLogGroup from '../../CloudWatch/StepFunctionsLogs';
import { Duration } from 'aws-cdk-lib';

interface HandleCloverCreatedNotificationStepsProps {
  createCloverConsumerState: StateMachine;
  saveOrder: IFunction;
  saveOrderPosData: IFunction;
}

/**
 * Handles creating new order (with or without customers)
 *
 * Input:
 *  - cloverOrder
 *  - merchantId
 *  - store
 */
class HandleCloverCreatedNotificationSteps extends Construct {
  public readonly state: StateMachine;

  constructor(
    scope: Construct,
    id: string,
    props: HandleCloverCreatedNotificationStepsProps
  ) {
    super(scope, id);

    const startCreateConsumerStep = new StepFunctionsStartExecution(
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
            merchantId: JsonPath.stringAt('$.input.merchantId'),
            cloverOrder: JsonPath.stringAt('$.input.cloverOrder'),
          },
        }),
      }
    );

    const saveOrderStep = new LambdaInvoke(this, 'SaveOrderStep', {
      lambdaFunction: props.saveOrder,
      resultPath: '$.order',
      payload: TaskInput.fromObject({
        arguments: {
          createOrder: JsonPath.stringAt('$.input.cloverOrder.createOrder'),
          consumer: JsonPath.stringAt('$.consumer.Payload'),
        },
      }),
    });

    const saveOrderPosDataStep = new LambdaInvoke(
      this,
      'SaveOrderPosDataStep',
      {
        lambdaFunction: props.saveOrderPosData,
        resultPath: '$.orderPosData',
        payload: TaskInput.fromObject({
          arguments: {
            orderId: JsonPath.stringAt('$.order.Payload.id'),
            createOrder: JsonPath.stringAt('$.input.cloverOrder.createOrder'),
          },
        }),
      }
    );

    const definition = Chain.start(
      new Choice(this, 'Is remote customer ID present?')
        .when(
          Condition.and(
            Condition.isPresent('$.input.cloverOrder.remoteConsumerId'),
            Condition.isNotNull('$.input.cloverOrder.remoteConsumerId')
          ),
          startCreateConsumerStep
        )
        .otherwise(
          new Pass(this, 'Customer not present inside the order', {
            resultPath: '$.consumer',
            result: Result.fromObject({ Payload: null }),
          })
        )
        .afterwards()
    )
      .next(saveOrderStep)
      .next(saveOrderPosDataStep)
      .next(new Succeed(this, 'Clover event handled'));

    const logGroup = new StepFunctionsLogGroup(
      this,
      'HandleCloverCreatedNotificationStepsGroup'
    );

    this.state = new StateMachine(
      this,
      'HandleCloverCreatedNotificationStateMachine',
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

export default HandleCloverCreatedNotificationSteps;
