import {
  StateMachine,
  StateMachineType,
  Succeed,
  LogLevel,
  TaskInput,
  JsonPath,
  Pass,
  Choice,
  Condition,
  IStateMachine,
} from 'aws-cdk-lib/aws-stepfunctions';
import { Construct } from 'constructs';
import { IFunction } from 'aws-cdk-lib/aws-lambda';
import {
  LambdaInvoke,
  StepFunctionsStartExecution,
} from 'aws-cdk-lib/aws-stepfunctions-tasks';
import { Duration } from 'aws-cdk-lib';
import StepFunctionsLogGroup from '../../CloudWatch/StepFunctionsLogs';

interface GetSquareOrdersStepsProps {
  getStore: IFunction;
  getSquareOrders: IFunction;
  saveSquareOrders: IStateMachine;
}

class GetSquareOrdersSteps extends Construct {
  public readonly state: StateMachine;

  constructor(scope: Construct, id: string, props: GetSquareOrdersStepsProps) {
    super(scope, id);

    /*
      InitalState:
      {
        input: {
          storeId: string
        }
      }
    */

    const getStore = new LambdaInvoke(this, 'GetStore', {
      lambdaFunction: props.getStore,
      resultPath: '$.store',
      payload: TaskInput.fromObject({
        arguments: {
          id: JsonPath.stringAt('$.input.storeId'),
        },
      }),
    });

    const getSquareOrders = new LambdaInvoke(this, 'GetSquareOrders', {
      lambdaFunction: props.getSquareOrders,
      resultPath: '$.createOrders',
      payload: TaskInput.fromObject({
        arguments: {
          squareAccessToken: JsonPath.stringAt(
            '$.store.Payload.pos.posData.accessToken'
          ),
          squareLocationId: JsonPath.stringAt(
            '$.store.Payload.pos.posData.locationId'
          ),
          storeId: JsonPath.stringAt('$.store.Payload.id'),
          storeCurrency: JsonPath.stringAt('$.store.Payload.currency'),
          limit: 20,
          cursor: JsonPath.stringAt('$.ordersCursor'),
        },
      }),
    });

    const saveSquareOrders = new StepFunctionsStartExecution(
      this,
      'saveSquareOrders',
      {
        stateMachine: props.saveSquareOrders,
        resultPath: '$.saveSquareOrdersExecution',
        input: TaskInput.fromObject({
          input: {
            createOrders: JsonPath.stringAt('$.createOrders.Payload.elements'),
          },
        }),
      }
    );

    const getAndSaveSquareOrders = getSquareOrders.next(saveSquareOrders).next(
      new Pass(this, 'Select orders cursor', {
        parameters: {
          'store.$': '$.store',
          'ordersCursor.$': '$.createOrders.Payload.cursor',
        },
      })
    );

    const definition = new Pass(this, 'Set cursor for orders', {
      parameters: {
        'input.$': '$.input',
        ordersCursor: false,
      },
    })
      .next(getStore)
      .next(getAndSaveSquareOrders)
      .next(
        new Choice(this, 'Has order cursor?')
          .when(Condition.isString('$.ordersCursor'), getAndSaveSquareOrders)
          .otherwise(new Succeed(this, 'Square orders saved'))
      );

    const logGroup = new StepFunctionsLogGroup(
      this,
      'GetSquareOrdersStepsGroup'
    );

    this.state = new StateMachine(this, 'GetSquareOrdersStateMachine', {
      definition,
      timeout: Duration.hours(3),
      stateMachineType: StateMachineType.STANDARD,
      logs: {
        destination: logGroup,
        level: LogLevel.ALL,
      },
    });
  }
}

export default GetSquareOrdersSteps;
