import {
  StateMachine,
  StateMachineType,
  Succeed,
  LogLevel,
  TaskInput,
  JsonPath,
  IStateMachine,
} from 'aws-cdk-lib/aws-stepfunctions';
import { Construct } from 'constructs';
import { IFunction } from 'aws-cdk-lib/aws-lambda';
import {
  LambdaInvoke,
  StepFunctionsStartExecution,
} from 'aws-cdk-lib/aws-stepfunctions-tasks';
import { Duration } from 'aws-cdk-lib';
import StepFunctionsLogGroup from '../CloudWatch/StepFunctionsLogs';

interface UpdatePosLocationIdStepsProps {
  updatePosLocationId: IFunction;
  getLocations: IFunction;
  triggerGetSquareData: IFunction;
  getStore: IFunction;
  createStoreAndSharedAudience: IStateMachine;
}

class UpdatePosLocationIdSteps extends Construct {
  public readonly state: StateMachine;

  constructor(
    scope: Construct,
    id: string,
    props: UpdatePosLocationIdStepsProps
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
        resultPath: '$.triggerResult',
      }
    );

    const definition = getStore
      .next(getLocations)
      .next(updatePosLocationId)
      .next(triggerGetSquareData)
      .next(createStoreAndSharedAudience)
      .next(
        new Succeed(this, 'Square data added', {
          outputPath: '$.store.Payload.pos',
        })
      );

    const logGroup = new StepFunctionsLogGroup(
      this,
      'UpdatePosLocationIdStepsGroup'
    );

    this.state = new StateMachine(this, 'UpdatePosLocationIdStateMachine', {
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

export default UpdatePosLocationIdSteps;
