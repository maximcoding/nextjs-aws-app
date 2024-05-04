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
import { Duration } from 'aws-cdk-lib';
import StepFunctionsLogGroup from '../CloudWatch/StepFunctionsLogs';

interface GetStoreLocationStepsProps {
  getStore: IFunction;
  getSquareLocation: IFunction;
}

class GetStoreLocationSteps extends Construct {
  public readonly state: StateMachine;

  constructor(scope: Construct, id: string, props: GetStoreLocationStepsProps) {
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

    const getSquareLocation = new LambdaInvoke(this, 'GetSquareLocation', {
      lambdaFunction: props.getSquareLocation,
      resultPath: '$.squareLocation',
    });

    const definition = getStore
      .next(
        new Choice(this, 'Is store with Square POS?')
          .when(
            Condition.and(
              Condition.isPresent('$.store.Payload.pos.type'),
              Condition.stringEquals('$.store.Payload.pos.type', 'square')
            ),
            getSquareLocation
          )
          .otherwise(
            new Succeed(
              this,
              'Store connected manually - returning location from DB',
              {
                outputPath: '$.store.Payload.address',
              }
            )
          )
          .afterwards()
      )
      .next(
        new Succeed(this, 'Square location fetched', {
          outputPath: '$.squareLocation.Payload',
        })
      );

    const logGroup = new StepFunctionsLogGroup(this, 'GetStoreLocationGroup');

    this.state = new StateMachine(this, 'GetStoreLocationStateMachine', {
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

export default GetStoreLocationSteps;
