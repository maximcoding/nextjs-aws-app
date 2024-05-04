import { IFunction } from 'aws-cdk-lib/aws-lambda';
import { Construct } from 'constructs';
import {
  Choice,
  Condition,
  JsonPath,
  LogLevel,
  StateMachine,
  StateMachineType,
  Succeed,
  TaskInput,
} from 'aws-cdk-lib/aws-stepfunctions';
import { LambdaInvoke } from 'aws-cdk-lib/aws-stepfunctions-tasks';
import StepFunctionsLogGroup from '../../CloudWatch/StepFunctionsLogs';
import { Duration } from 'aws-cdk-lib';

interface CreateConsumerStepsProps {
  getSquareCustomer: IFunction;
  createConsumer: IFunction;
  saveConsumerPosData: IFunction;
}

/**
 * Creates consumer from Square event or order
 *
 * Input:
 *  - store
 *  - squareOrder
 *  - remoteCustomerId
 *
 *  Output:
 *    - consumer
 */
class CreateConsumerSteps extends Construct {
  public readonly state: StateMachine;

  constructor(scope: Construct, id: string, props: CreateConsumerStepsProps) {
    super(scope, id);

    const getSquareCustomerFromEvent = new LambdaInvoke(
      this,
      'GetSquareCustomerFromEvent',
      {
        lambdaFunction: props.getSquareCustomer,
        resultPath: '$.squareCustomer',
        payload: TaskInput.fromObject({
          arguments: {
            squareAccessToken: JsonPath.stringAt(
              '$.input.store.pos.posData.accessToken'
            ),
            squareCustomerId: JsonPath.stringAt('$.input.remoteCustomerId'),
          },
        }),
      }
    );

    const getSquareCustomerFromOrder = new LambdaInvoke(
      this,
      'GetSquareCustomerFromOrder',
      {
        lambdaFunction: props.getSquareCustomer,
        resultPath: '$.squareCustomer',
        payload: TaskInput.fromObject({
          arguments: {
            squareAccessToken: JsonPath.stringAt(
              '$.input.store.pos.posData.accessToken'
            ),
            squareCustomerId: JsonPath.stringAt(
              '$.input.squareOrder.remoteConsumerId'
            ),
          },
        }),
      }
    );

    const createConsumer = new LambdaInvoke(this, 'CreateConsumer', {
      lambdaFunction: props.createConsumer,
      resultPath: '$.consumer',
      payload: TaskInput.fromObject({
        arguments: {
          consumer: JsonPath.stringAt('$.squareCustomer.Payload'),
          address: JsonPath.stringAt('$.input.store.address'),
        },
      }),
    });

    const saveSquareCustomerPosData = new LambdaInvoke(
      this,
      'saveSquareCustomerPosData',
      {
        lambdaFunction: props.saveConsumerPosData,
        resultPath: '$.consumerPosData',
        payload: TaskInput.fromObject({
          arguments: {
            consumerId: JsonPath.stringAt('$.consumer.Payload.id'),
            createConsumer: JsonPath.stringAt('$.squareCustomer.Payload'),
          },
        }),
      }
    );

    const getSquareCustomer = new Choice(
      this,
      'Get Square customer from event or order?'
    )
      .when(
        Condition.and(
          Condition.isPresent('$.input.remoteCustomerId'),
          Condition.isNotNull('$.input.remoteCustomerId')
        ),
        getSquareCustomerFromEvent
      )
      .when(
        Condition.and(
          Condition.isPresent('$.input.squareOrder.remoteConsumerId'),
          Condition.isNotNull('$.input.squareOrder.remoteConsumerId')
        ),
        getSquareCustomerFromOrder
      )
      .afterwards();

    const definition = getSquareCustomer
      .next(createConsumer)
      .next(
        new Choice(this, 'Consumer created?')
          .when(
            Condition.and(
              Condition.isPresent('$.consumer.Payload'),
              Condition.isNotNull('$.consumer.Payload')
            ),
            saveSquareCustomerPosData
          )
          .otherwise(
            new Succeed(this, 'Consumer not created - missing required data', {
              outputPath: '$.consumer',
            })
          )
          .afterwards()
      )
      .next(
        new Succeed(this, 'Consumer created', {
          outputPath: '$.consumer',
        })
      );

    const logGroup = new StepFunctionsLogGroup(
      this,
      'CreateConsumerStepsGroup'
    );

    this.state = new StateMachine(this, 'CreateConsumerStateMachine', {
      definition,
      timeout: Duration.minutes(5),
      stateMachineType: StateMachineType.EXPRESS,
      logs: {
        destination: logGroup,
        level: LogLevel.ALL,
      },
    });
  }
}

export default CreateConsumerSteps;
