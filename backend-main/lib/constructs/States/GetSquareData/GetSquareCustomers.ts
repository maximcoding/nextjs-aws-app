import {
  StateMachine,
  StateMachineType,
  LogLevel,
  TaskInput,
  JsonPath,
  Pass,
  Choice,
  Condition,
  IStateMachine,
  Succeed,
} from 'aws-cdk-lib/aws-stepfunctions';
import { Construct } from 'constructs';
import { IFunction } from 'aws-cdk-lib/aws-lambda';
import {
  LambdaInvoke,
  StepFunctionsStartExecution,
} from 'aws-cdk-lib/aws-stepfunctions-tasks';
import { Duration } from 'aws-cdk-lib';
import StepFunctionsLogGroup from '../../CloudWatch/StepFunctionsLogs';

interface GetSquareCustomersStepsProps {
  getStore: IFunction;
  getSquareCustomers: IFunction;
  saveSquareCustomer: IStateMachine;
  getSquareOrders: IStateMachine;
}

class GetSquareCustomersSteps extends Construct {
  public readonly state: StateMachine;

  constructor(
    scope: Construct,
    id: string,
    props: GetSquareCustomersStepsProps
  ) {
    super(scope, id);

    /*
     * Initial state:
     * {
     *  input: {
     *    storeId: string
     *  }
     * }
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

    const saveSquareCustomers = new StepFunctionsStartExecution(
      this,
      'saveSquareCustomers',
      {
        stateMachine: props.saveSquareCustomer,
        resultPath: '$.saveSquareCustomersExecution',
        input: TaskInput.fromObject({
          input: {
            createConsumers: JsonPath.stringAt(
              '$.createConsumers.Payload.elements'
            ),
            address: JsonPath.stringAt('$.store.Payload.address'),
          },
        }),
      }
    );

    const getAndSaveSquareCustomers = getSquareCustomers
      .next(saveSquareCustomers)
      .next(
        new Pass(this, 'Select customer cursor', {
          parameters: {
            'store.$': '$.store',
            'customersCursor.$': '$.createConsumers.Payload.cursor',
          },
        })
      );

    const getSquareOrders = new StepFunctionsStartExecution(
      this,
      'getSquareOrders',
      {
        stateMachine: props.getSquareOrders,
        input: TaskInput.fromObject({
          input: {
            storeId: JsonPath.stringAt('$.store.Payload.id'),
          },
        }),
      }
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
            getSquareOrders.next(
              new Succeed(this, 'Getting customers finished')
            )
          )
      );

    const logGroup = new StepFunctionsLogGroup(
      this,
      'GetSquareCustomersStepsGroup'
    );

    this.state = new StateMachine(this, 'GetSquareCustomersStateMachine', {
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

export default GetSquareCustomersSteps;
