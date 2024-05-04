import { Duration } from 'aws-cdk-lib';
import { IFunction } from 'aws-cdk-lib/aws-lambda';
import {
  JsonPath,
  LogLevel,
  StateMachine,
  StateMachineType,
  Succeed,
  TaskInput,
} from 'aws-cdk-lib/aws-stepfunctions';
import { LambdaInvoke } from 'aws-cdk-lib/aws-stepfunctions-tasks';
import { Construct } from 'constructs';
import StepFunctionsLogGroup from '../CloudWatch/StepFunctionsLogs';

interface GetSquareStoresLocationsProps {
  getStore: IFunction;
  getLocations: IFunction;
}

class GetSquareStoresLocationsSteps extends Construct {
  public readonly state: StateMachine;

  constructor(
    scope: Construct,
    id: string,
    props: GetSquareStoresLocationsProps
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

    const definition = getStore.next(getLocations).next(
      new Succeed(this, 'Locations fetched', {
        outputPath: '$.locations.Payload.locations',
      })
    );

    const logGroup = new StepFunctionsLogGroup(
      this,
      'GetSquareStoresLocationsGroup'
    );

    this.state = new StateMachine(
      this,
      'GetSquareStoresLocationsStateMachine',
      {
        definition,
        timeout: Duration.minutes(5),
        stateMachineType: StateMachineType.EXPRESS,
        logs: {
          destination: logGroup,
          level: LogLevel.ALL,
        },
      }
    );
  }
}

export default GetSquareStoresLocationsSteps;
