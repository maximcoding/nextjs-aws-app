import {
  StateMachine,
  StateMachineType,
  Succeed,
  LogLevel,
  TaskInput,
  JsonPath,
  Choice,
  Condition,
  Pass,
} from 'aws-cdk-lib/aws-stepfunctions';
import { Construct } from 'constructs';
import { IFunction } from 'aws-cdk-lib/aws-lambda';
import { LambdaInvoke } from 'aws-cdk-lib/aws-stepfunctions-tasks';
import { Duration } from 'aws-cdk-lib';
import StepFunctionsLogGroup from '../CloudWatch/StepFunctionsLogs';

interface UpdateStoreAudienceStepsProps {
  getStoreAudiences: IFunction;
  getNewConsumersForStore: IFunction;
  addConsumersToStoreFBAudiences: IFunction;
  updateStoreAudiences: IFunction;
}

class UpdateStoreAudiencesSteps extends Construct {
  public readonly state: StateMachine;

  constructor(
    scope: Construct,
    id: string,
    props: UpdateStoreAudienceStepsProps
  ) {
    super(scope, id);

    const getStoreAudiences = new LambdaInvoke(this, 'getStoreAudiences', {
      lambdaFunction: props.getStoreAudiences,
      resultPath: '$.storeAudiences',
      payload: TaskInput.fromObject({
        arguments: {
          audienceUpdatedAt: JsonPath.stringAt('$.input.updateDate'),
          storeId: JsonPath.stringAt('$.input.storeId'),
        },
      }),
    });

    const getNewConsumersForStore = new LambdaInvoke(
      this,
      'GetNewConsumersForStore',
      {
        lambdaFunction: props.getNewConsumersForStore,
        resultPath: '$.consumers',
        payload: TaskInput.fromObject({
          arguments: {
            paginate: true,
            storeId: JsonPath.stringAt('$.input.storeId'),
            createDate: JsonPath.stringAt('$.input.updateDate'),
            limit: 50,
            cursor: JsonPath.stringAt('$.consumersCursor'),
          },
        }),
      }
    );

    const addConsumersToStoreFBAudiences = new LambdaInvoke(
      this,
      'addConsumersToStoreFBAudiences',
      {
        lambdaFunction: props.addConsumersToStoreFBAudiences,
        resultPath: '$.results',
        payload: TaskInput.fromObject({
          arguments: {
            consumers: JsonPath.stringAt('$.consumers.Payload.elements'),
            storeAudiences: JsonPath.stringAt(
              '$.storeAudiences.Payload.elements'
            ),
          },
        }),
      }
    );

    const updateStoreAudiences = new LambdaInvoke(
      this,
      'UpdateStoreAudiences',
      {
        lambdaFunction: props.updateStoreAudiences,
        resultPath: '$.results',
        payload: TaskInput.fromObject({
          arguments: {
            storeAudiences: JsonPath.stringAt(
              '$.storeAudiences.Payload.elements'
            ),
            payload: {
              audienceUpdatedAt: JsonPath.stringAt('$$.Execution.StartTime'),
            },
          },
        }),
      }
    );

    const consumersLoop = getNewConsumersForStore
      .next(addConsumersToStoreFBAudiences)
      .next(
        new Pass(this, 'Extract consumers cursor', {
          parameters: {
            'storeAudiences.$': '$.storeAudiences',
            'consumersCursor.$': '$.consumers.Payload.cursor',
            'input.$': '$.input',
          },
        })
      );

    const definition = new Pass(this, 'Set initial cursor', {
      parameters: {
        consumersCursor: false,
        'input.$': '$.input',
      },
    })
      .next(getStoreAudiences)
      .next(consumersLoop)
      .next(
        new Choice(this, 'Have consumers list a cursor?', {
          inputPath: '$',
        })
          .when(
            Condition.and(
              Condition.isPresent('$.consumersCursor'),
              Condition.isString('$.consumersCursor')
            ),
            consumersLoop
          )
          .otherwise(
            updateStoreAudiences.next(
              new Succeed(this, 'Store audiences updated')
            )
          )
      );

    const logGroup = new StepFunctionsLogGroup(
      this,
      'UpdateStoreAudiencesStepsGroup'
    );

    this.state = new StateMachine(this, 'UpdateStoreAudiencesStateMachine', {
      definition,
      timeout: Duration.hours(1),
      stateMachineType: StateMachineType.STANDARD,
      logs: {
        destination: logGroup,
        level: LogLevel.ALL,
      },
    });
  }
}

export default UpdateStoreAudiencesSteps;
