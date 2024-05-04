import {
  StateMachine,
  StateMachineType,
  Succeed,
  LogLevel,
  TaskInput,
  JsonPath,
  IStateMachine,
  Choice,
  Condition,
  Pass,
} from 'aws-cdk-lib/aws-stepfunctions';
import { Construct } from 'constructs';
import { IFunction } from 'aws-cdk-lib/aws-lambda';
import {
  LambdaInvoke,
  StepFunctionsStartExecution,
} from 'aws-cdk-lib/aws-stepfunctions-tasks';
import { Duration } from 'aws-cdk-lib';
import StepFunctionsLogGroup from '../CloudWatch/StepFunctionsLogs';

interface UpdateStoreLocationIdStepsProps {
  updatePosLocationId: IFunction;
  getLocations: IFunction;
  triggerGetSquareData: IFunction;
  getStore: IFunction;
  createStoreAndSharedAudience: IStateMachine;
}

class UpdateStoreLocationIdSteps extends Construct {
  public readonly state: StateMachine;

  constructor(
    scope: Construct,
    id: string,
    props: UpdateStoreLocationIdStepsProps
  ) {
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

    const getLocations = new LambdaInvoke(this, 'GetLocations', {
      lambdaFunction: props.getLocations,
      resultPath: '$.locations',
      payload: TaskInput.fromObject({
        arguments: {
          squareAccessToken: JsonPath.stringAt(
            '$.store.Payload.pos.posData.accessToken'
          ),
        },
      }),
    });

    const updatePosLocationId = new LambdaInvoke(this, 'UpdatePosLocationId', {
      lambdaFunction: props.updatePosLocationId,
      resultPath: '$.store',
      payload: TaskInput.fromObject({
        arguments: {
          storeId: JsonPath.stringAt('$.input.storeId'),
          locationId: JsonPath.stringAt('$.input.locationId'),
          locations: JsonPath.stringAt('$.locations.Payload.locations'),
        },
      }),
    });

    const createStoreAndSharedAudience = new StepFunctionsStartExecution(
      this,
      'CreateStoreAndSharedAudience',
      {
        stateMachine: props.createStoreAndSharedAudience,
        input: TaskInput.fromObject({
          input: {
            store: JsonPath.stringAt('$.store.Payload'),
          },
        }),
        resultPath: '$.audiences',
      }
    );

    const triggerGetSquareData = new LambdaInvoke(
      this,
      'TriggerGetSquareData',
      {
        lambdaFunction: props.triggerGetSquareData,
        resultPath: JsonPath.DISCARD,
      }
    );

    const definition = getStore
      .next(getLocations)
      .next(updatePosLocationId)
      .next(
        new Choice(this, 'Is store with Square POS?', { inputPath: '$' })
          .when(
            Condition.and(
              Condition.isPresent('$.store.Payload.pos.type'),
              Condition.stringEquals('$.store.Payload.pos.type', 'square')
            ),
            triggerGetSquareData.next(createStoreAndSharedAudience)
          )
          .otherwise(
            new Pass(this, 'Store not with Square - not fetching data')
          )
          .afterwards()
      )
      .next(
        new Succeed(this, 'Store location ID updated', {
          outputPath: '$.store.Payload',
        })
      );

    const logGroup = new StepFunctionsLogGroup(
      this,
      'UpdateStoreLocationIdStepsGroup'
    );

    this.state = new StateMachine(this, 'UpdateStoreLocationIdStateMachine', {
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

export default UpdateStoreLocationIdSteps;
