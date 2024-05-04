import {
  StateMachine,
  StateMachineType,
  Succeed,
  LogLevel,
  TaskInput,
  JsonPath,
  Parallel,
  Choice,
  Condition,
  Pass,
  Wait,
  WaitTime,
} from 'aws-cdk-lib/aws-stepfunctions';
import { Construct } from 'constructs';
import { IFunction } from 'aws-cdk-lib/aws-lambda';
import {
  LambdaInvoke,
  StepFunctionsStartExecution,
} from 'aws-cdk-lib/aws-stepfunctions-tasks';
import { Duration } from 'aws-cdk-lib';
import StepFunctionsLogGroup from '../../CloudWatch/StepFunctionsLogs';

interface HandleSquareNotificationStepsProps {
  getStoreByLocation: IFunction;
  getSquareOrder: IFunction;
  getOrderBy: IFunction;
  handleCreatedNotificationState: StateMachine;
  handleUpdatedNotificationState: StateMachine;
}

/*
  Initial state:
  {
    input: {
      locationId,
      remoteCustomerId,
      remoteOrderId,
      eventType: 'created' | 'updated'
    }
  }
*/
class HandleSquareNotificationSteps extends Construct {
  public readonly state: StateMachine;

  constructor(
    scope: Construct,
    id: string,
    props: HandleSquareNotificationStepsProps
  ) {
    super(scope, id);

    // We are handling a Square notification too soon, and sometimes not all data (like customer having email)
    // is available when we try to fetch it
    const initialExecutionDelay = new Wait(
      this,
      'Wait for Square to process all data',
      {
        time: WaitTime.duration(Duration.minutes(1)),
      }
    );

    const getStoreByLocation = new LambdaInvoke(this, 'GetStoreByLocation', {
      lambdaFunction: props.getStoreByLocation,
      resultPath: '$.store',
      payload: TaskInput.fromObject({
        arguments: {
          locationId: JsonPath.stringAt('$.input.locationId'),
        },
      }),
    });

    const getSquareOrder = new LambdaInvoke(this, 'GetSquareOrder', {
      lambdaFunction: props.getSquareOrder,
      payload: TaskInput.fromObject({
        arguments: {
          squareAccessToken: JsonPath.stringAt(
            '$.store.Payload.pos.posData.accessToken'
          ),
          remoteOrderId: JsonPath.stringAt('$.input.remoteOrderId'),
          storeId: JsonPath.stringAt('$.store.Payload.id'),
          storeCurrency: JsonPath.stringAt('$.store.Payload.currency'),
        },
      }),
    });

    const getOrderBy = new LambdaInvoke(this, 'GetOrderBy', {
      lambdaFunction: props.getOrderBy,
      payload: TaskInput.fromObject({
        arguments: {
          storeId: JsonPath.stringAt('$.store.Payload.id'),
          remoteId: JsonPath.stringAt('$.input.remoteOrderId'),
        },
      }),
    });

    const startHandleCreatedNotification = new StepFunctionsStartExecution(
      this,
      'StartHandleCreatedNotification',
      {
        stateMachine: props.handleCreatedNotificationState,
        input: TaskInput.fromObject({
          input: {
            squareOrder: JsonPath.stringAt('$.squareOrder.Payload'),
            store: JsonPath.stringAt('$.store.Payload'),
            remoteCustomerId: JsonPath.stringAt('$.input.remoteCustomerId'),
          },
        }),
      }
    );

    const startHandleUpdatedNotification = new StepFunctionsStartExecution(
      this,
      'StartHandleUpdatedNotification',
      {
        stateMachine: props.handleUpdatedNotificationState,
        input: TaskInput.fromObject({
          input: {
            squareOrder: JsonPath.stringAt('$.squareOrder.Payload'),
            order: JsonPath.stringAt('$.order.Payload'),
            store: JsonPath.stringAt('$.store.Payload'),
            remoteCustomerId: JsonPath.stringAt('$.input.remoteCustomerId'),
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
      .otherwise(startHandleCreatedNotification)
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
        startHandleUpdatedNotification
      )
      .otherwise(new Succeed(this, 'Order does not exist in system'))
      .afterwards();

    const definition = initialExecutionDelay
      .next(getStoreByLocation)
      .next(
        new Parallel(this, 'Get order details', {
          resultPath: '$.data',
        })
          .branch(getSquareOrder)
          .branch(getOrderBy)
          .next(
            new Pass(this, 'Restructure State', {
              parameters: {
                'input.$': '$.input',
                'store.$': '$.store',
                'squareOrder.$': '$.data[0]',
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
      'HandlerSquareNotificationStepsGroup'
    );

    this.state = new StateMachine(
      this,
      'HandlerSquareNotificationStateMachine',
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

export default HandleSquareNotificationSteps;
