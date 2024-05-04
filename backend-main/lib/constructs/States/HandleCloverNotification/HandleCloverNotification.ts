import { Construct } from 'constructs';
import {
  Choice,
  Condition,
  JsonPath,
  LogLevel,
  Parallel,
  Pass,
  StateMachine,
  StateMachineType,
  Succeed,
  TaskInput,
} from 'aws-cdk-lib/aws-stepfunctions';
import StepFunctionsLogGroup from '../../CloudWatch/StepFunctionsLogs';
import { Duration } from 'aws-cdk-lib';
import { IFunction } from 'aws-cdk-lib/aws-lambda';
import {
  LambdaInvoke,
  StepFunctionsStartExecution,
} from 'aws-cdk-lib/aws-stepfunctions-tasks';

interface HandleCloverNotificationStepsProps {
  getStoreBy: IFunction;
  getCloverOrder: IFunction;
  getOrderBy: IFunction;
  handleCreatedNotificationState: StateMachine;
  handleUpdatedNotificationState: StateMachine;
}

/**
 * Handle Clover notification
 *
 * Input:
 *  - merchantId: string
 *  - remoteOrderId: string
 *  - eventType: 'created' | 'updated'
 */
class HandleCloverNotificationSteps extends Construct {
  public readonly state: StateMachine;

  constructor(
    scope: Construct,
    id: string,
    props: HandleCloverNotificationStepsProps
  ) {
    super(scope, id);

    const getStoreStep = new LambdaInvoke(this, 'GetStoreStep', {
      lambdaFunction: props.getStoreBy,
      resultPath: '$.store',
      payload: TaskInput.fromObject({
        arguments: {
          merchantId: JsonPath.stringAt('$.input.merchantId'),
          posType: 'clover',
        },
      }),
    });

    const getCloverOrderStep = new LambdaInvoke(this, 'GetCloverOrderStep', {
      lambdaFunction: props.getCloverOrder,
      payload: TaskInput.fromObject({
        arguments: {
          merchantId: JsonPath.stringAt('$.input.merchantId'),
          id: JsonPath.stringAt('$.input.remoteOrderId'),
          longLivedAccessToken: JsonPath.stringAt(
            '$.store.Payload.pos.posData.accessToken'
          ),
          storeId: JsonPath.stringAt('$.store.Payload.id'),
          storeCurrency: JsonPath.stringAt('$.store.Payload.currency'),
        },
      }),
    });

    const getOrderStep = new LambdaInvoke(this, 'GetOrderStep', {
      lambdaFunction: props.getOrderBy,
      payload: TaskInput.fromObject({
        arguments: {
          storeId: JsonPath.stringAt('$.store.Payload.id'),
          remoteId: JsonPath.stringAt('$.input.remoteOrderId'),
        },
      }),
    });

    const startHandleCreatedNotificationStep = new StepFunctionsStartExecution(
      this,
      'StartHandleCreatedNotificationStep',
      {
        stateMachine: props.handleCreatedNotificationState,
        input: TaskInput.fromObject({
          input: {
            cloverOrder: JsonPath.stringAt('$.cloverOrder.Payload'),
            store: JsonPath.stringAt('$.store.Payload'),
            merchantId: JsonPath.stringAt('$.input.merchantId'),
          },
        }),
      }
    );

    const startHandleUpdatedNotificationStep = new StepFunctionsStartExecution(
      this,
      'StartHandleUpdatedNotificationStep',
      {
        stateMachine: props.handleUpdatedNotificationState,
        input: TaskInput.fromObject({
          input: {
            cloverOrder: JsonPath.stringAt('$.cloverOrder.Payload'),
            order: JsonPath.stringAt('$.order.Payload'),
            store: JsonPath.stringAt('$.store.Payload'),
            merchantId: JsonPath.stringAt('$.input.merchantId'),
          },
        }),
      }
    );

    const handleEventCreated = new Choice(
      this,
      'Create: Does order exist in DB?'
    )
      .when(
        Condition.and(
          Condition.isPresent('$.order.Payload.id'),
          Condition.isNotNull('$.order.Payload.id')
        ),
        new Succeed(this, 'Order already exists in system')
      )
      .otherwise(startHandleCreatedNotificationStep)
      .afterwards();

    const handleEventUpdated = new Choice(
      this,
      'Update: Does order exist in DB and does not have a customer?'
    )
      .when(
        Condition.and(
          Condition.isPresent('$.order.Payload.id'),
          Condition.isNotNull('$.order.Payload.id'),
          Condition.or(
            Condition.isNotPresent('$.order.Payload.consumerId'),
            Condition.isNull('$.order.Payload.consumerId')
          )
        ),
        startHandleUpdatedNotificationStep
      )
      .otherwise(new Succeed(this, 'Order does not exist in system'))
      .afterwards();

    const definition = getStoreStep
      .next(
        new Parallel(this, 'Get order details', {
          resultPath: '$.data',
        })
          .branch(getCloverOrderStep)
          .branch(getOrderStep)
          .next(
            new Pass(this, 'Restructure State', {
              parameters: {
                'input.$': '$.input',
                'store.$': '$.store',
                'cloverOrder.$': '$.data[0]',
                'order.$': '$.data[1]',
              },
            })
          )
      )
      .next(
        new Choice(this, 'Event type: "created" or "updated"?')
          .when(
            Condition.stringEquals('$.input.eventType', 'created'),
            handleEventCreated
          )
          .when(
            Condition.stringEquals('$.input.eventType', 'updated'),
            handleEventUpdated
          )
          .afterwards()
      );

    const logGroup = new StepFunctionsLogGroup(
      this,
      'HandleCloverNotificationStepsGroup'
    );

    this.state = new StateMachine(
      this,
      'HandleCloverNotificationStateMachine',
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

export default HandleCloverNotificationSteps;
