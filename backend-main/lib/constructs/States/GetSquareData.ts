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
} from 'aws-cdk-lib/aws-stepfunctions';
import { Construct } from 'constructs';
import { IFunction } from 'aws-cdk-lib/aws-lambda';
import { LambdaInvoke } from 'aws-cdk-lib/aws-stepfunctions-tasks';
import { Duration } from 'aws-cdk-lib';
import StepFunctionsLogGroup from '../CloudWatch/StepFunctionsLogs';

interface GetSquareDataStepsProps {
  getStore: IFunction;
  getSquareOrders: IFunction;
  saveSquareOrders: IFunction;
  getSquareCustomers: IFunction;
  saveSquareCustomers: IFunction;
  extendCreateConsumersWithId: IFunction;
  extendCreateOrdersWithId: IFunction;
  saveOrdersPosData: IFunction;
  saveConsumersPosData: IFunction;
}

class GetSquareDataSteps extends Construct {
  public readonly state: StateMachine;

  constructor(scope: Construct, id: string, props: GetSquareDataStepsProps) {
    super(scope, id);

    const getStore = new LambdaInvoke(this, 'GetStore', {
      lambdaFunction: props.getStore,
      resultPath: '$.store',
      payload: TaskInput.fromObject({
        arguments: {
          id: JsonPath.stringAt('$.input.storeId'),
        },
      }),
    });

    const getSquareCustomers = new LambdaInvoke(this, 'GetSquareCustomers', {
      lambdaFunction: props.getSquareCustomers,
      resultPath: '$.createConsumers',
      payload: TaskInput.fromObject({
        arguments: {
          squareAccessToken: JsonPath.stringAt(
            '$.store.Payload.pos.posData.accessToken'
          ),
          limit: 50,
          cursor: JsonPath.stringAt('$.customersCursor'),
        },
      }),
    });

    const saveSquareCustomers = new LambdaInvoke(this, 'SaveSquareCustomers', {
      lambdaFunction: props.saveSquareCustomers,
      resultPath: '$.consumers',
      payload: TaskInput.fromObject({
        arguments: {
          consumers: JsonPath.stringAt('$.createConsumers.Payload.elements'),
          address: JsonPath.stringAt('$.store.Payload.address'),
        },
      }),
    });

    const extendCreateConsumersWithId = new LambdaInvoke(
      this,
      'ExtendCreateConsumersWithId',
      {
        lambdaFunction: props.extendCreateConsumersWithId,
        resultPath: '$.createConsumersWithId',
        payload: TaskInput.fromObject({
          arguments: {
            consumers: JsonPath.stringAt('$.consumers.Payload'),
            createConsumers: JsonPath.stringAt(
              '$.createConsumers.Payload.elements'
            ),
          },
        }),
      }
    );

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
          limit: 10,
          cursor: JsonPath.stringAt('$.ordersCursor'),
        },
      }),
    });

    const saveSquareOrders = new LambdaInvoke(this, 'SaveSquareOrders', {
      lambdaFunction: props.saveSquareOrders,
      resultPath: '$.orders',
      payload: TaskInput.fromObject({
        arguments: JsonPath.stringAt('$.createOrders.Payload.elements'),
      }),
    });

    const extendCreateOrdersWithId = new LambdaInvoke(
      this,
      'ExtendCreateOrdersWithId',
      {
        lambdaFunction: props.extendCreateOrdersWithId,
        resultPath: '$.createOrdersWithId',
        payload: TaskInput.fromObject({
          arguments: {
            createOrders: JsonPath.stringAt('$.createOrders.Payload.elements'),
            orders: JsonPath.stringAt('$.orders.Payload'),
          },
        }),
      }
    );

    const saveOrdersPosData = new LambdaInvoke(this, 'SaveOrdersPosData', {
      lambdaFunction: props.saveOrdersPosData,
      resultPath: '$.ordersPosData',
      payload: TaskInput.fromObject({
        arguments: {
          createOrdersWithId: JsonPath.stringAt('$.createOrdersWithId.Payload'),
        },
      }),
    });

    const saveConsumersPosData = new LambdaInvoke(
      this,
      'SaveConsumersPosData',
      {
        lambdaFunction: props.saveConsumersPosData,
        resultPath: '$.consumersPosData',
        payload: TaskInput.fromObject({
          arguments: {
            createConsumersWithId: JsonPath.stringAt(
              '$.createConsumersWithId.Payload'
            ),
          },
        }),
      }
    );

    const getAndSaveSquareCustomers = getSquareCustomers
      .next(saveSquareCustomers)
      .next(extendCreateConsumersWithId)
      .next(saveConsumersPosData)
      .next(
        new Pass(this, 'Select customer cursor', {
          parameters: {
            'store.$': '$.store',
            'customersCursor.$': '$.createConsumers.Payload.cursor',
          },
        })
      );

    const getAndSaveSquareOrders = getSquareOrders
      .next(saveSquareOrders)
      .next(extendCreateOrdersWithId)
      .next(saveOrdersPosData)
      .next(
        new Pass(this, 'Select orders cursor', {
          parameters: {
            'store.$': '$.store',
            'ordersCursor.$': '$.createOrders.Payload.cursor',
          },
        })
      );

    const definition = new Pass(this, 'Set cursor for customers', {
      parameters: {
        'input.$': '$.input',
        customersCursor: false,
      },
    })
      .next(getStore)

      .next(getAndSaveSquareCustomers)
      .next(
        new Choice(this, 'Has consumer cursor?')
          .when(
            Condition.isString('$.customersCursor'),
            getAndSaveSquareCustomers
          )
          .otherwise(
            new Pass(this, 'Set cursor for orders', {
              parameters: {
                'store.$': '$.store',
                ordersCursor: false,
              },
            })
              .next(getAndSaveSquareOrders)
              .next(
                new Choice(this, 'Has order cursor?')
                  .when(
                    Condition.isString('$.ordersCursor'),
                    getAndSaveSquareOrders
                  )
                  .otherwise(
                    new Succeed(this, 'Square data added', {
                      outputPath: '$',
                    })
                  )
              )
          )
      );

    const logGroup = new StepFunctionsLogGroup(this, 'GetSquareDataStepsGroup');

    this.state = new StateMachine(this, 'GetSquareDataStateMachine', {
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

export default GetSquareDataSteps;
