import {
  StateMachine,
  StateMachineType,
  Succeed,
  LogLevel,
  Parallel,
  Pass,
  TaskInput,
  JsonPath,
} from 'aws-cdk-lib/aws-stepfunctions';
import { Construct } from 'constructs';
import { IFunction } from 'aws-cdk-lib/aws-lambda';
import { LambdaInvoke } from 'aws-cdk-lib/aws-stepfunctions-tasks';
import { Duration } from 'aws-cdk-lib';
import StepFunctionsLogGroup from '../CloudWatch/StepFunctionsLogs';

interface CreateCampaignStepsProps {
  getUser: IFunction;
  getBudget: IFunction;
  createCampaignInDb: IFunction;
  createSubscription: IFunction;
  triggerInitializeCampaign: IFunction;
}

class CreateCampaignSteps extends Construct {
  public readonly state: StateMachine;

  constructor(scope: Construct, id: string, props: CreateCampaignStepsProps) {
    super(scope, id);

    const getBudget = new LambdaInvoke(this, 'GetBudgetJob', {
      lambdaFunction: props.getBudget,
      payload: TaskInput.fromObject({
        arguments: {
          priceId: JsonPath.stringAt('$.input.priceId'),
        },
      }),
    });

    const getUser = new LambdaInvoke(this, 'GetUserJob', {
      lambdaFunction: props.getUser,
    });

    const createCampaign = new LambdaInvoke(
      this,
      'Create Campaign in database',
      {
        lambdaFunction: props.createCampaignInDb,
        resultPath: '$.campaign',
      }
    );

    const createSubscription = new LambdaInvoke(this, 'CreateSubscription', {
      lambdaFunction: props.createSubscription,
      resultPath: '$.stripeSubscription',
      payload: TaskInput.fromObject({
        arguments: {
          customerId: JsonPath.stringAt('$.user.Payload.stripeId'),
          priceId: JsonPath.stringAt('$.input.priceId'),
          paymentMethodId: JsonPath.stringAt('$.input.paymentMethodId'),
        },
      }),
    });

    const triggerInitializeCampaign = new LambdaInvoke(
      this,
      'TriggerInitializeCampaign',
      {
        lambdaFunction: props.triggerInitializeCampaign,
        resultPath: '$.triggerInitializeCampaign',
        payload: TaskInput.fromObject({
          input: {
            campaignId: JsonPath.stringAt('$.campaign.Payload.id'),
            storeId: JsonPath.stringAt('$.input.storeId'),
            groupId: JsonPath.stringAt('$.input.groupId'),
            contentRemoteIds: JsonPath.stringAt('$.input.contentRemoteIds'),
            priceId: JsonPath.stringAt('$.input.priceId'),
          },
          identity: JsonPath.stringAt('$.identity'),
        }),
      }
    );

    const logGroup = new StepFunctionsLogGroup(this, 'CreateCampaignGroup');

    const definition = new Parallel(this, 'Get Data', {
      resultPath: '$.data',
    })
      .branch(getUser)
      .branch(getBudget)
      .next(
        new Pass(this, 'Restructure State', {
          parameters: {
            'input.$': '$.input',
            'user.$': '$.data[0]',
            'budget.$': '$.data[1]',
            'identity.$': '$.identity',
          },
        })
      )
      .next(createSubscription)
      .next(createCampaign)
      .next(triggerInitializeCampaign)
      .next(
        new Succeed(this, 'End', {
          outputPath: '$',
        })
      );

    this.state = new StateMachine(this, 'CreateCampaignStateMachine', {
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

export default CreateCampaignSteps;
