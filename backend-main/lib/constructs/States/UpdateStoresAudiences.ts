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
  Chain,
  IStateMachine,
  Map,
} from 'aws-cdk-lib/aws-stepfunctions';
import { Construct } from 'constructs';
import { IFunction } from 'aws-cdk-lib/aws-lambda';
import {
  LambdaInvoke,
  StepFunctionsStartExecution,
} from 'aws-cdk-lib/aws-stepfunctions-tasks';
import { Duration } from 'aws-cdk-lib';
import StepFunctionsLogGroup from '../CloudWatch/StepFunctionsLogs';

interface UpdateStoresAudiencesStepsProps {
  chooseUpdateDate: IFunction;
  getStoresBy: IFunction;
  updateStoreAudience: IStateMachine;
}

class UpdateStoresAudiencesSteps extends Construct {
  public readonly state: StateMachine;

  constructor(
    scope: Construct,
    id: string,
    props: UpdateStoresAudiencesStepsProps
  ) {
    super(scope, id);

    const chooseUpdateDate = new LambdaInvoke(this, 'chooseUpdateDate', {
      lambdaFunction: props.chooseUpdateDate,
      payload: TaskInput.fromObject({
        arguments: {
          executionDate: JsonPath.stringAt('$$.Execution.StartTime'),
        },
      }),
      resultPath: '$.updateDate',
    });

    const getStores = new LambdaInvoke(this, 'getStores', {
      lambdaFunction: props.getStoresBy,
      resultPath: '$.stores',
      payload: TaskInput.fromObject({
        arguments: {
          audienceUpdateDate: JsonPath.stringAt('$.updateDate.Payload'),
          isManuallyConnected: false,
          paginate: true,
          limit: 50,
          cursor: JsonPath.stringAt('$.storesCursor'),
        },
      }),
    });

    const updateStoreAudience = new StepFunctionsStartExecution(
      this,
      'UpdateStoreAudience',
      {
        stateMachine: props.updateStoreAudience,
        input: TaskInput.fromObject({
          input: {
            storeId: JsonPath.stringAt('$.store.id'),
            updateDate: JsonPath.stringAt('$.updateDate'),
          },
        }),
        resultPath: '$.audiences',
      }
    );

    const storesLoop = getStores
      .next(
        new Map(this, 'Iterate through store audiences', {
          maxConcurrency: 10,
          itemsPath: JsonPath.stringAt('$.stores.Payload.elements'),
          parameters: {
            'store.$': '$$.Map.Item.Value',
            'updateDate.$': '$.updateDate.Payload',
          },
          resultPath: JsonPath.DISCARD,
        }).iterator(updateStoreAudience)
      )
      .next(
        new Pass(this, 'Extract stores cursor', {
          parameters: {
            'storesCursor.$': '$.stores.Payload.cursor',
            'updateDate.$': '$.updateDate',
          },
        })
      );

    const definition = Chain.start(
      new Choice(this, 'Is date specified?', {
        inputPath: '$',
      })
        .when(Condition.isNotPresent('$.input.updateDate'), chooseUpdateDate)
        .otherwise(
          new Pass(this, 'Extract update date', {
            parameters: {
              'updateDate.Payload.$': JsonPath.stringAt('$.input.updateDate'),
            },
          })
        )
        .afterwards()
    )
      .next(
        new Pass(this, 'Set initial cursor', {
          parameters: {
            storesCursor: false,
            'updateDate.$': '$.updateDate',
          },
        })
      )
      .next(storesLoop)
      .next(
        new Choice(this, 'Have store audiences list a cursor?', {
          inputPath: '$',
        })
          .when(
            Condition.and(
              Condition.isPresent('$.storesCursor'),
              Condition.isString('$.storesCursor')
            ),
            storesLoop
          )
          .otherwise(new Succeed(this, 'Stores audiences updated'))
      );

    const logGroup = new StepFunctionsLogGroup(
      this,
      'UpdateStoresAudiencesStepsGroup'
    );

    this.state = new StateMachine(this, 'UpdateStoresAudiencesStateMachine', {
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

export default UpdateStoresAudiencesSteps;
