import { Construct } from 'constructs';
import {
  Choice,
  Condition,
  IStateMachine,
  JsonPath,
  LogLevel,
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

type CreateLegacyStoreStepsProps = {
  createLegacyStore: IFunction;
  createStoreAndSharedAudience: IStateMachine;
};

/**
 * input:
 *  - clientId
 *  - clientSecret
 *  - integrationToken
 */
class CreateLegacyStoreSteps extends Construct {
  public readonly state: StateMachine;

  constructor(
    scope: Construct,
    id: string,
    props: CreateLegacyStoreStepsProps
  ) {
    super(scope, id);

    const createLegacyStoreStep = new LambdaInvoke(
      this,
      'CreateLegacyStoreStep',
      {
        lambdaFunction: props.createLegacyStore,
        resultPath: '$.legacyStore',
        payload: TaskInput.fromObject({
          arguments: {
            clientId: JsonPath.stringAt('$.input.clientId'),
            clientSecret: JsonPath.stringAt('$.input.clientSecret'),
            integrationToken: JsonPath.stringAt('$.input.integrationToken'),
          },
        }),
      }
    );

    const createStoreAndSharedAudienceStep = new StepFunctionsStartExecution(
      this,
      'CreateStoreAndSharedAudienceStep',
      {
        stateMachine: props.createStoreAndSharedAudience,
        resultPath: '$.audiences',
        input: TaskInput.fromObject({
          input: {
            store: JsonPath.stringAt('$.legacyStore.Payload.store'),
          },
        }),
      }
    );

    const logGroup = new StepFunctionsLogGroup(
      this,
      'CreateLegacyStoreStepsLogs'
    );

    const definition = createLegacyStoreStep
      .next(
        new Choice(this, 'Was store created?', { inputPath: '$' })
          .when(
            Condition.and(
              Condition.isPresent('$.legacyStore.Payload.store'),
              Condition.isNotNull('$.legacyStore.Payload.store')
            ),
            createStoreAndSharedAudienceStep
          )
          .otherwise(
            new Succeed(this, 'Legacy store not created', {
              outputPath: '$.legacyStore.Payload.result',
            })
          )
          .afterwards()
      )
      .next(
        new Succeed(this, 'Legacy store created', {
          outputPath: '$.legacyStore.Payload.result',
        })
      );

    this.state = new StateMachine(this, 'CreateLegacyStoreStateMachine', {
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

export default CreateLegacyStoreSteps;
