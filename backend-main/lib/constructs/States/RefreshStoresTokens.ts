import { Construct } from 'constructs';
import {
  Chain,
  Choice,
  Condition,
  JsonPath,
  LogLevel,
  Map,
  Pass,
  StateMachine,
  StateMachineType,
  Succeed,
  TaskInput,
} from 'aws-cdk-lib/aws-stepfunctions';
import { IFunction } from 'aws-cdk-lib/aws-lambda';
import {
  LambdaInvoke,
  StepFunctionsStartExecution,
} from 'aws-cdk-lib/aws-stepfunctions-tasks';
import StepFunctionsLogGroup from '../CloudWatch/StepFunctionsLogs';
import { Duration } from 'aws-cdk-lib';

interface RefreshStoresTokensStepsProps {
  getStoresBy: IFunction;
  refreshSquareToken: StateMachine;
}

class RefreshStoresTokensSteps extends Construct {
  public readonly state: StateMachine;

  constructor(
    scope: Construct,
    id: string,
    props: RefreshStoresTokensStepsProps
  ) {
    super(scope, id);

    const startRefreshSquareToken = new StepFunctionsStartExecution(
      this,
      'startRefreshSquareTokenStep',
      {
        stateMachine: props.refreshSquareToken,
        input: TaskInput.fromObject({
          input: {
            storeId: JsonPath.stringAt('$.storeId'),
            refreshToken: JsonPath.stringAt('$.refreshToken'),
          },
        }),
      }
    );

    const mapThroughSquareStores = new Map(
      this,
      'Iterate through Square Stores',
      {
        maxConcurrency: 10,
        itemsPath: JsonPath.stringAt('$.squareStores.Payload.elements'),
        resultPath: '$.mappedStores',
        parameters: {
          'storeId.$': '$$.Map.Item.Value.id',
          'refreshToken.$': '$$.Map.Item.Value.pos.posData.refreshToken',
        },
      }
    ).iterator(startRefreshSquareToken);

    const getSquareStores = new LambdaInvoke(this, 'getSquareStoresStep', {
      lambdaFunction: props.getStoresBy,
      resultPath: '$.squareStores',
      payload: TaskInput.fromObject({
        arguments: {
          posType: 'square',
          paginate: true,
          limit: 50,
          cursor: JsonPath.stringAt('$.squareStoresCursor'),
        },
      }),
    })
      .next(mapThroughSquareStores)
      .next(
        new Pass(this, 'Extract Square Stores cursor', {
          parameters: {
            'squareStoresCursor.$': '$.squareStores.Payload.cursor',
          },
        })
      );

    const definition = Chain.start(
      new Pass(this, 'Set initial cursor', {
        parameters: {
          squareStoresCursor: false,
        },
      })
    )
      .next(getSquareStores)
      .next(
        new Choice(this, 'Square Stores list has a cursor?', {
          inputPath: '$',
        })
          .when(
            Condition.and(
              Condition.isPresent('$.squareStoresCursor'),
              Condition.isString('$.squareStoresCursor')
            ),
            getSquareStores
          )
          .otherwise(new Succeed(this, 'Square Stores updated'))
      );

    const logGroup = new StepFunctionsLogGroup(
      this,
      'RefreshStoresTokensStepsGroup'
    );

    this.state = new StateMachine(this, 'RefreshStoresTokensStateMachine', {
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

export default RefreshStoresTokensSteps;
