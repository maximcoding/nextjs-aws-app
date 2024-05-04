import {
  Choice,
  Condition,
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

interface AddSquareTokenStepsProps {
  getSquareToken: IFunction;
  getMerchantData: IFunction;
  validateCsrpCode: IFunction;
  getStore: IFunction;
  createStore: IFunction;
  savePos: IFunction;
  getLocations: IFunction;
  triggerGetSquareData: IFunction;
  createStoreAndSharedAudience: IStateMachine;
}

class AddSquareTokenSteps extends Construct {
  public readonly state: StateMachine;

  constructor(scope: Construct, id: string, props: AddSquareTokenStepsProps) {
    super(scope, id);

    const validateCsrpCode = new LambdaInvoke(this, 'ValidateCsrpCode', {
      lambdaFunction: props.validateCsrpCode,
      resultPath: '$.groupAndStore',
      payload: TaskInput.fromObject({
        arguments: {
          csrpCode: JsonPath.stringAt('$.input.csrpCode'),
        },
      }),
    });

    const getSquareToken = new LambdaInvoke(this, 'GetSquareToken', {
      lambdaFunction: props.getSquareToken,
      resultPath: '$.squareToken',
    });

    const getMerchantData = new LambdaInvoke(this, 'GetMerchantData', {
      lambdaFunction: props.getMerchantData,
      resultPath: '$.merchant',
      payload: TaskInput.fromObject({
        arguments: {
          merchantId: JsonPath.stringAt('$.squareToken.Payload.merchantId'),
          accessToken: JsonPath.stringAt('$.squareToken.Payload.accessToken'),
        },
      }),
    });

    const getStore = new LambdaInvoke(this, 'GetStore', {
      lambdaFunction: props.getStore,
      resultPath: '$.store',
      payload: TaskInput.fromObject({
        arguments: {
          id: JsonPath.stringAt('$.groupAndStore.Payload.storeId'),
        },
      }),
    });

    const createStore = new LambdaInvoke(this, 'CreateStore', {
      lambdaFunction: props.createStore,
      resultPath: '$.store',
      payload: TaskInput.fromObject({
        arguments: {
          groupId: JsonPath.stringAt('$.groupAndStore.Payload.groupId'),
          businessName: JsonPath.stringAt('$.merchant.Payload.businessName'),
          currency: JsonPath.stringAt('$.merchant.Payload.currency'),
          country: JsonPath.stringAt('$.merchant.Payload.country'),
        },
      }),
    });

    const getLocations = new LambdaInvoke(this, 'GetLocations', {
      lambdaFunction: props.getLocations,
      resultPath: '$.locations',
      payload: TaskInput.fromObject({
        arguments: {
          squareAccessToken: JsonPath.stringAt(
            '$.squareToken.Payload.accessToken'
          ),
        },
      }),
    });

    const savePos = new LambdaInvoke(this, 'SavePOS', {
      lambdaFunction: props.savePos,
      resultPath: '$.store',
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

    const definition = validateCsrpCode
      .next(getSquareToken)
      .next(getMerchantData)
      .next(
        new Choice(this, 'Is store specified?', {
          inputPath: '$',
        })
          .when(
            Condition.and(
              Condition.isPresent('$.groupAndStore.Payload'),
              Condition.isNotNull('$.groupAndStore.Payload.storeId')
            ),
            getStore
          )
          .otherwise(createStore)
          .afterwards()
      )
      .next(getLocations)
      .next(savePos)
      .next(
        new Choice(this, 'Has one location?', {
          inputPath: '$',
        })
          .when(
            Condition.numberEquals('$.locations.Payload.count', 1),
            createStoreAndSharedAudience.next(triggerGetSquareData)
          )
          .otherwise(
            new Succeed(this, 'Multiple locations found. User choice required.')
          )
          .afterwards()
      )
      .next(
        new Succeed(this, 'Token added', {
          outputPath: '$',
        })
      );

    const logGroup = new StepFunctionsLogGroup(
      this,
      'AddSquareTokenStepsGroup'
    );

    this.state = new StateMachine(this, 'AddSquareTokenStateMachine', {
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

export default AddSquareTokenSteps;
