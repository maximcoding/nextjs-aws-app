import {
  StateMachine,
  StateMachineType,
  LogLevel,
  TaskInput,
  JsonPath,
  Succeed,
  Pass,
} from 'aws-cdk-lib/aws-stepfunctions';
import { Construct } from 'constructs';
import { IFunction } from 'aws-cdk-lib/aws-lambda';
import { LambdaInvoke } from 'aws-cdk-lib/aws-stepfunctions-tasks';
import { Duration } from 'aws-cdk-lib';
import StepFunctionsLogGroup from '../../CloudWatch/StepFunctionsLogs';

interface SaveSquareCustomersStepsProps {
  saveSquareCustomers: IFunction;
  extendCreateConsumersWithId: IFunction;
  saveConsumersPosData: IFunction;
}

class SaveSquareCustomersSteps extends Construct {
  public readonly state: StateMachine;

  constructor(
    scope: Construct,
    id: string,
    props: SaveSquareCustomersStepsProps
  ) {
    super(scope, id);
    /*
      InitialState:{
        input: {
          createConsumers: CreateConsumer[],
          address: StoreLocation,
        },
      }
    */

    const saveSquareCustomers = new LambdaInvoke(this, 'SaveSquareCustomers', {
      lambdaFunction: props.saveSquareCustomers,
      resultPath: '$.consumers',
      payload: TaskInput.fromObject({
        arguments: {
          consumers: JsonPath.stringAt('$.input.createConsumers'),
          address: JsonPath.stringAt('$.input.address'),
        },
      }),
      retryOnServiceExceptions: true,
    });

    const extendCreateConsumersWithId = new LambdaInvoke(
      this,
      'ExtendCreateConsumersWithId',
      {
        lambdaFunction: props.extendCreateConsumersWithId,
        payload: TaskInput.fromObject({
          arguments: {
            consumers: JsonPath.stringAt('$.consumers.Payload'),
            createConsumers: JsonPath.stringAt('$.input.createConsumers'),
          },
        }),
      }
    );

    const saveConsumersPosData = new LambdaInvoke(
      this,
      'SaveConsumersPosData',
      {
        lambdaFunction: props.saveConsumersPosData,
        payload: TaskInput.fromObject({
          arguments: {
            createConsumersWithId: JsonPath.stringAt('$.Payload'),
          },
        }),
      }
    );
    const definition = new Pass(this, 'Initial state', {
      parameters: {
        'input.$': '$.input',
      },
    })
      .next(saveSquareCustomers)
      .next(extendCreateConsumersWithId)
      .next(saveConsumersPosData)
      .next(new Succeed(this, 'Saving Square Consumers finished'));

    const logGroup = new StepFunctionsLogGroup(
      this,
      'SaveSquareCustomersStepsGroup'
    );

    this.state = new StateMachine(this, 'SaveSquareCustomersStateMachine', {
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

export default SaveSquareCustomersSteps;
