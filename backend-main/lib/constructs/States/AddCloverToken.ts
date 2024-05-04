import { IFunction } from 'aws-cdk-lib/aws-lambda';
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
import {
  LambdaInvoke,
  StepFunctionsStartExecution,
} from 'aws-cdk-lib/aws-stepfunctions-tasks';
import StepFunctionsLogGroup from '../CloudWatch/StepFunctionsLogs';
import { Duration } from 'aws-cdk-lib';

interface AddCloverTokenStepsProps {
  validateCsrpCode: IFunction;
  getCloverToken: IFunction;
  getMerchant: IFunction;
  getStore: IFunction;
  createStore: IFunction;
  savePos: IFunction;
  createStoreAndSharedAudienceState: IStateMachine;
  getCloverDataState: IStateMachine;
}

/**
 * Handles Clover integration - creates or updates an existing store with POS information
 *
 * Input:
 *  - csrpCode
 *  - authCode
 *  - merchantId
 *
 * Output:
 *  - store
 */
class AddCloverTokenSteps extends Construct {
  public readonly state: StateMachine;

  constructor(scope: Construct, id: string, props: AddCloverTokenStepsProps) {
    super(scope, id);

    const validateCsrpCodeStep = new LambdaInvoke(
      this,
      'ValidateCsrpCodeStep',
      {
        lambdaFunction: props.validateCsrpCode,
        resultPath: '$.csrpCodeData',
        payload: TaskInput.fromObject({
          arguments: {
            csrpCode: JsonPath.stringAt('$.input.csrpCode'),
          },
        }),
      }
    );

    const getCloverTokenStep = new LambdaInvoke(this, 'GetCloverTokenStep', {
      lambdaFunction: props.getCloverToken,
      resultPath: '$.token',
      payload: TaskInput.fromObject({
        arguments: {
          authCode: JsonPath.stringAt('$.input.authCode'),
        },
      }),
    });

    const getMerchantStep = new LambdaInvoke(this, 'GetMerchantStep', {
      lambdaFunction: props.getMerchant,
      resultPath: '$.merchant',
      payload: TaskInput.fromObject({
        arguments: {
          longLivedAccessToken: JsonPath.stringAt(
            '$.token.Payload.longLivedAccessToken'
          ),
          merchantId: JsonPath.stringAt('$.input.merchantId'),
        },
      }),
    });

    const getStoreStep = new LambdaInvoke(this, 'GetStoreStep', {
      lambdaFunction: props.getStore,
      resultPath: '$.store',
      payload: TaskInput.fromObject({
        arguments: {
          id: JsonPath.stringAt('$.csrpCodeData.Payload.storeId'),
        },
      }),
    });

    const createStoreStep = new LambdaInvoke(this, 'CreateStoreStep', {
      lambdaFunction: props.createStore,
      resultPath: '$.store',
      payload: TaskInput.fromObject({
        arguments: {
          groupId: JsonPath.stringAt('$.csrpCodeData.Payload.groupId'),
          businessName: JsonPath.stringAt('$.merchant.Payload.businessName'),
          country: JsonPath.stringAt('$.merchant.Payload.country'),
          currency: JsonPath.stringAt('$.merchant.Payload.currency'),
        },
      }),
    });

    const savePosStep = new LambdaInvoke(this, 'SavePosStep', {
      lambdaFunction: props.savePos,
      resultPath: '$.store',
      payload: TaskInput.fromObject({
        arguments: {
          storeId: JsonPath.stringAt('$.store.Payload.id'),
          merchant: JsonPath.stringAt('$.merchant.Payload'),
          token: JsonPath.stringAt('$.token.Payload'),
        },
      }),
    });

    const createStoreAndSharedAudienceStep = new StepFunctionsStartExecution(
      this,
      'CreateStoreAndSharedAudienceStep',
      {
        stateMachine: props.createStoreAndSharedAudienceState,
        resultPath: '$.createAudiencesExecution',
        input: TaskInput.fromObject({
          input: {
            store: JsonPath.stringAt('$.store.Payload'),
          },
        }),
      }
    );

    const getCloverDataStep = new StepFunctionsStartExecution(
      this,
      'GetCloverDataStep',
      {
        stateMachine: props.getCloverDataState,
        resultPath: '$.getCloverDataExecution',
        input: TaskInput.fromObject({
          input: {
            storeId: JsonPath.stringAt('$.store.Payload.id'),
            merchantId: JsonPath.stringAt('$.input.merchantId'),
          },
        }),
      }
    );

    const definition = validateCsrpCodeStep
      .next(getCloverTokenStep)
      .next(getMerchantStep)
      .next(
        new Choice(this, 'Is store specified?', { inputPath: '$' })
          .when(
            Condition.and(
              Condition.isPresent('$.csrpCodeData.Payload'),
              Condition.isNotNull('$.csrpCodeData.Payload.storeId')
            ),
            getStoreStep
          )
          .otherwise(createStoreStep)
          .afterwards()
      )
      .next(savePosStep)
      .next(createStoreAndSharedAudienceStep)
      .next(getCloverDataStep)
      .next(new Succeed(this, 'Clover connected', { outputPath: '$' }));

    const logGroup = new StepFunctionsLogGroup(
      this,
      'AddCloverTokenStepsGroup'
    );

    this.state = new StateMachine(this, 'AddCloverTokenStateMachine', {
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

export default AddCloverTokenSteps;
