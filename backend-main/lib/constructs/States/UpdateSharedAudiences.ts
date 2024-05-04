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
} from 'aws-cdk-lib/aws-stepfunctions';
import { Construct } from 'constructs';
import { IFunction } from 'aws-cdk-lib/aws-lambda';
import { LambdaInvoke } from 'aws-cdk-lib/aws-stepfunctions-tasks';
import { Duration } from 'aws-cdk-lib';
import StepFunctionsLogGroup from '../CloudWatch/StepFunctionsLogs';

interface UpdateSharedAudiencesStepsProps {
  chooseUpdateDate: IFunction;
  getSharedAudiences: IFunction;
  getConsumers: IFunction;
  addConsumersToSharedFBAudiences: IFunction;
  updateSharedAudiences: IFunction;
}

class UpdateSharedAudiencesSteps extends Construct {
  public readonly state: StateMachine;

  constructor(
    scope: Construct,
    id: string,
    props: UpdateSharedAudiencesStepsProps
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

    const getSharedAudiences = new LambdaInvoke(this, 'getSharedAudiences', {
      lambdaFunction: props.getSharedAudiences,
      resultPath: '$.sharedAudiences',
      payload: TaskInput.fromObject({
        arguments: {
          audienceUpdatedAt: JsonPath.stringAt('$.updateDate.Payload'),
        },
      }),
    });

    const addConsumersToSharedFBAudiences = new LambdaInvoke(
      this,
      'addConsumersToSharedFBAudiences',
      {
        lambdaFunction: props.addConsumersToSharedFBAudiences,
        resultPath: '$.updatedFBAudiences',
        payload: TaskInput.fromObject({
          arguments: {
            consumers: JsonPath.stringAt('$.consumers.Payload.elements'),
            sharedAudiences: JsonPath.stringAt('$.sharedAudiences.Payload'),
          },
        }),
      }
    );

    const getAndUpdateConsumers = new LambdaInvoke(this, 'getConsumers', {
      lambdaFunction: props.getConsumers,
      resultPath: '$.consumers',
      payload: TaskInput.fromObject({
        arguments: {
          paginate: true,
          createDate: JsonPath.stringAt('$.updateDate.Payload'),
          cursor: JsonPath.stringAt('$.consumersCursor'),
          limit: 5,
        },
      }),
    })
      .next(addConsumersToSharedFBAudiences)
      .next(
        new Pass(this, 'Extract consumer cursor', {
          parameters: {
            'sharedAudiences.$': '$.sharedAudiences',
            'updateDate.$': '$.updateDate',
            'consumersCursor.$': '$.consumers.Payload.cursor',
          },
        })
      );

    const updateSharedAudiences = new LambdaInvoke(
      this,
      'updateSharedAudiences',
      {
        lambdaFunction: props.updateSharedAudiences,
        resultPath: '$.updatedAudiences',
        payload: TaskInput.fromObject({
          arguments: {
            sharedAudiences: JsonPath.stringAt('$.sharedAudiences.Payload'),
            payload: {
              audienceUpdatedAt: JsonPath.stringAt('$$.Execution.StartTime'),
            },
          },
        }),
      }
    );

    const updateAudiences = getAndUpdateConsumers.next(
      new Choice(this, 'Have consumers list a cursor?', {
        inputPath: '$',
      })
        .when(
          Condition.and(
            Condition.isPresent('$.consumersCursor'),
            Condition.isString('$.consumersCursor')
          ),
          getAndUpdateConsumers
        )
        .otherwise(
          updateSharedAudiences.next(new Succeed(this, 'Audiences updated'))
        )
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
            consumersCursor: false,
            'updateDate.$': '$.updateDate',
          },
        })
      )
      .next(getSharedAudiences)
      .next(
        new Pass(this, 'SharedAudiencesLength', {
          parameters: {
            audiencesLength: JsonPath.stringAt(
              'States.ArrayLength($.sharedAudiences.Payload)'
            ),
            'sharedAudiences.$': '$.sharedAudiences',
            'updateDate.$': '$.updateDate',
            'consumersCursor.$': '$.consumersCursor',
          },
        })
      )
      .next(
        new Choice(this, 'HaveAudiencesToUpdate')
          .when(
            Condition.numberGreaterThan('$.audiencesLength', 0),
            updateAudiences
          )
          .otherwise(new Succeed(this, 'Nothing to update!'))
      );

    const logGroup = new StepFunctionsLogGroup(
      this,
      'UpdateSharedAudiencesStepsGroup'
    );

    this.state = new StateMachine(this, 'UpdateSharedAudiencesStateMachine', {
      definition,
      timeout: Duration.hours(2),
      stateMachineType: StateMachineType.STANDARD,
      logs: {
        destination: logGroup,
        level: LogLevel.ALL,
      },
    });
  }
}

export default UpdateSharedAudiencesSteps;
