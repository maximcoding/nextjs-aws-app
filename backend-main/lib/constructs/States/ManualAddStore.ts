import {
  StateMachine,
  StateMachineType,
  LogLevel,
  TaskInput,
  JsonPath,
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
import StepFunctionsLogGroup from '../CloudWatch/StepFunctionsLogs';

interface ManualAddStoreProps {
  manualAddStore: IFunction;
  createStoreAndSharedAudience: IStateMachine;
  storeAdded: IFunction;
}

class ManualAddStore extends Construct {
  public readonly state: StateMachine;

  constructor(scope: Construct, id: string, props: ManualAddStoreProps) {
    super(scope, id);

    /*
      Initial state:
      {
        input: {
          groupId,
          type,
          name,
          country,
          city,
          street,
          state,
        }
      }
    */

    const manualAddStore = new LambdaInvoke(this, 'ManualAddStore', {
      lambdaFunction: props.manualAddStore,
      resultPath: '$.store',
      payload: TaskInput.fromObject({
        arguments: JsonPath.stringAt('$.input'),
      }),
    });

    const storeAdded = new LambdaInvoke(this, 'Send info to Zapier', {
      lambdaFunction: props.storeAdded,
      resultPath: JsonPath.DISCARD,
      payload: TaskInput.fromObject({
        arguments: JsonPath.stringAt('$.input'),
        store: JsonPath.stringAt('$.store.Payload'),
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

    const logGroup = new StepFunctionsLogGroup(this, 'ManualAddStoreLogs');

    const end = new Succeed(this, 'ManualAddStoreFinished', {
      outputPath: '$.store.Payload',
    });

    const definition = manualAddStore
      .next(createStoreAndSharedAudience)
      .next(
        storeAdded.addCatch(end, {
          resultPath: JsonPath.DISCARD,
        })
      )
      .next(end);

    this.state = new StateMachine(this, 'ManualAddStoreStateMachine', {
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

export default ManualAddStore;
