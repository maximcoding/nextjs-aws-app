import {
  StateMachine,
  StateMachineType,
  Succeed,
  LogLevel,
  TaskInput,
  JsonPath,
  Pass,
} from 'aws-cdk-lib/aws-stepfunctions';
import { Construct } from 'constructs';
import { IFunction } from 'aws-cdk-lib/aws-lambda';
import { LambdaInvoke } from 'aws-cdk-lib/aws-stepfunctions-tasks';
import { Duration } from 'aws-cdk-lib';
import StepFunctionsLogGroup from '../../CloudWatch/StepFunctionsLogs';

interface SaveSquareOrderStepsProps {
  saveOrdersPosData: IFunction;
  extendCreateOrdersWithId: IFunction;
  saveSquareOrders: IFunction;
}

class SaveSquareOrderSteps extends Construct {
  public readonly state: StateMachine;

  constructor(scope: Construct, id: string, props: SaveSquareOrderStepsProps) {
    super(scope, id);

    /*
      InitialState:
      { 
        input: {
          createOrders: CreateOrder[],
        }
      }
    */
    const saveSquareOrders = new LambdaInvoke(this, 'SaveSquareOrders', {
      lambdaFunction: props.saveSquareOrders,
      resultPath: '$.orders',
      payload: TaskInput.fromObject({
        arguments: JsonPath.stringAt('$.input.createOrders'),
      }),
    });

    const extendCreateOrdersWithId = new LambdaInvoke(
      this,
      'ExtendCreateOrdersWithId',
      {
        lambdaFunction: props.extendCreateOrdersWithId,
        payload: TaskInput.fromObject({
          arguments: {
            createOrders: JsonPath.stringAt('$.input.createOrders'),
            orders: JsonPath.stringAt('$.orders.Payload'),
          },
        }),
      }
    );

    const saveOrdersPosData = new LambdaInvoke(this, 'SaveOrdersPosData', {
      lambdaFunction: props.saveOrdersPosData,
      payload: TaskInput.fromObject({
        arguments: {
          createOrdersWithId: JsonPath.stringAt('$.Payload'),
        },
      }),
    });

    const definition = new Pass(this, 'Initial state', {
      parameters: {
        'input.$': '$.input',
      },
    })
      .next(saveSquareOrders)
      .next(extendCreateOrdersWithId)
      .next(saveOrdersPosData)
      .next(new Succeed(this, 'Orders saved'));

    const logGroup = new StepFunctionsLogGroup(
      this,
      'SaveSquareOrdersStepsGroup'
    );

    this.state = new StateMachine(this, 'SaveSquareOrdersStateMachine', {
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

export default SaveSquareOrderSteps;
