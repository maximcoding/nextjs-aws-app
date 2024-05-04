import { IFunction } from 'aws-cdk-lib/aws-lambda';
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
import {
  LambdaInvoke,
  StepFunctionsStartExecution,
} from 'aws-cdk-lib/aws-stepfunctions-tasks';
import StepFunctionsLogGroup from '../../CloudWatch/StepFunctionsLogs';
import { Duration } from 'aws-cdk-lib';

interface HandleSquareCreatedNotificationStepsProps {
  createConsumerState: StateMachine;
  saveOrder: IFunction;
  saveOrderPosData: IFunction;
}

/**
 * Handles creating new orders (with or without customers)
 *
 * Input:
 *  - squareOrder
 *  - store
 *  - remoteCustomerId
 */
class HandleSquareCreatedNotificationSteps extends Construct {
  public readonly state: StateMachine;

  constructor(
    scope: Construct,
    id: string,
    props: HandleSquareCreatedNotificationStepsProps
  ) {
    super(scope, id);

    const startCreateConsumer = new StepFunctionsStartExecution(
      this,
      'StartCreateConsumer',
      {
        stateMachine: props.createConsumerState,
        integrationPattern: IntegrationPattern.RUN_JOB,
        resultPath: '$.consumer',
        resultSelector: {
          'Payload.$': '$.Output.Payload',
        },
        input: TaskInput.fromObject({
          input: {
            store: JsonPath.stringAt('$.input.store'),
            squareOrder: JsonPath.stringAt('$.input.squareOrder'),
            remoteCustomerId: JsonPath.stringAt('$.input.remoteCustomerId'),
          },
        }),
      }
    );

    const saveSquareOrder = new LambdaInvoke(this, 'SaveOrder', {
      lambdaFunction: props.saveOrder,
      resultPath: '$.order',
      payload: TaskInput.fromObject({
        arguments: {
          createOrder: JsonPath.stringAt('$.input.squareOrder.createOrder'),
          consumer: JsonPath.stringAt('$.consumer.Payload'),
        },
      }),
    });

    const saveSquareOrderPosData = new LambdaInvoke(
      this,
      'saveSquareOrderPosData',
      {
        lambdaFunction: props.saveOrderPosData,
        resultPath: '$.orderPosData',
        payload: TaskInput.fromObject({
          arguments: {
            orderId: JsonPath.stringAt('$.order.Payload.id'),
            createOrder: JsonPath.stringAt('$.input.squareOrder.createOrder'),
          },
        }),
      }
    );

    const definition = Chain.start(
      new Choice(this, 'Is remote customer ID present?')
        .when(
          Condition.or(
            Condition.and(
              Condition.isPresent('$.input.remoteCustomerId'),
              Condition.isNotNull('$.input.remoteCustomerId')
            ),
            Condition.and(
              Condition.isPresent('$.input.squareOrder.remoteConsumerId'),
              Condition.isNotNull('$.input.squareOrder.remoteConsumerId')
            )
          ),
          startCreateConsumer
        )
        .otherwise(
          new Pass(this, 'Customer not present inside the order', {
            resultPath: '$.consumer',
            result: Result.fromObject({ Payload: null }),
          })
        )
        .afterwards()
    )
      .next(saveSquareOrder)
      .next(saveSquareOrderPosData)
      .next(new Succeed(this, 'Square event handled'));

    const logGroup = new StepFunctionsLogGroup(
      this,
      'HandleSquareCreatedNotificationStepsGroup'
    );

    this.state = new StateMachine(
      this,
      'HandleSquareCreatedNotificationStateMachine',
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

export default HandleSquareCreatedNotificationSteps;
