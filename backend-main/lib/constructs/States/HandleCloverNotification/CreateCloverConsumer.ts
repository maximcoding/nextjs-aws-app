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
import { IFunction } from 'aws-cdk-lib/aws-lambda';
import { LambdaInvoke } from 'aws-cdk-lib/aws-stepfunctions-tasks';
import StepFunctionsLogGroup from '../../CloudWatch/StepFunctionsLogs';
import { Duration } from 'aws-cdk-lib';

interface CreateCloverConsumerStepsProps {
  getCloverCustomer: IFunction;
  createConsumer: IFunction;
  saveConsumerPosData: IFunction;
}

/**
 * Creates consumer from Clover order
 *
 * Input:
 *  - merchantId
 *  - store
 *  - cloverOrder
 *
 * Output:
 *  - consumer
 */
class CreateCloverConsumerSteps extends Construct {
  public readonly state: StateMachine;

  constructor(
    scope: Construct,
    id: string,
    props: CreateCloverConsumerStepsProps
  ) {
    super(scope, id);

    const getCloverCustomerStep = new LambdaInvoke(
      this,
      'GetCloverConsumerStep',
      {
        lambdaFunction: props.getCloverCustomer,
        resultPath: '$.cloverCustomer',
        payload: TaskInput.fromObject({
          arguments: {
            merchantId: JsonPath.stringAt('$.input.merchantId'),
            id: JsonPath.stringAt('$.input.cloverOrder.remoteConsumerId'),
            longLivedAccessToken: JsonPath.stringAt(
              '$.input.store.pos.posData.accessToken'
            ),
          },
        }),
      }
    );

    const createConsumerStep = new LambdaInvoke(this, 'CreateConsumerStep', {
      lambdaFunction: props.createConsumer,
      resultPath: '$.consumer',
      payload: TaskInput.fromObject({
        arguments: {
          consumer: JsonPath.stringAt('$.cloverCustomer.Payload'),
          address: JsonPath.stringAt('$.input.store.address'),
        },
      }),
    });

    const saveConsumerPosDataStep = new LambdaInvoke(
      this,
      'SaveConsumerPosDataStep',
      {
        lambdaFunction: props.saveConsumerPosData,
        resultPath: '$.consumerPosData',
        payload: TaskInput.fromObject({
          arguments: {
            consumerId: JsonPath.stringAt('$.consumer.Payload.id'),
            createConsumer: JsonPath.stringAt('$.cloverCustomer.Payload'),
          },
        }),
      }
    );

    const definition = getCloverCustomerStep
      .next(createConsumerStep)
      .next(
        new Choice(this, 'Consumer created?')
          .when(
            Condition.and(
              Condition.isPresent('$.consumer.Payload'),
              Condition.isNotNull('$.consumer.Payload')
            ),
            saveConsumerPosDataStep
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
      'CreateCloverConsumerStepsGroup'
    );

    this.state = new StateMachine(this, 'CreateCloverConsumerStateMachine', {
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

export default CreateCloverConsumerSteps;
