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

interface InitializeCampaignProps {
  getCampaign: IFunction;
  getUser: IFunction;
  getBudget: IFunction;
  getContent: IFunction;
  getStore: IFunction;
  createFacebookCampaign: IFunction;
  updateCampaign: IFunction;
  createFacebookAds: IFunction;
  getPaymentStatus: IFunction;
  getStoreAudience: IFunction;
  getSharedAudience: IFunction;
  saveAdSets: IFunction;
  getAddressLatLng: IFunction;
  campaignCreateTelemetry: IFunction;
}

class InitializeCampaign extends Construct {
  public readonly state: StateMachine;

  constructor(scope: Construct, id: string, props: InitializeCampaignProps) {
    super(scope, id);

    const getContent = new LambdaInvoke(this, 'GetContentJob', {
      lambdaFunction: props.getContent,
      payload: TaskInput.fromObject({
        arguments: {
          contentRemoteIds: JsonPath.listAt('$.input.contentRemoteIds'),
          groupId: JsonPath.stringAt('$.input.groupId'),
        },
      }),
    });

    const getStore = new LambdaInvoke(this, 'GetStore', {
      lambdaFunction: props.getStore,
      payload: TaskInput.fromObject({
        arguments: {
          id: JsonPath.stringAt('$.input.storeId'),
        },
      }),
    });

    const getStoreAddressLatLng = new LambdaInvoke(
      this,
      'GetStoreAddressLatLng',
      {
        lambdaFunction: props.getAddressLatLng,
        resultPath: '$.storeAddressLatLng',
        payload: TaskInput.fromObject({
          arguments: {
            address: JsonPath.stringAt('$.store.Payload.address'),
          },
        }),
      }
    );

    const getUser = new LambdaInvoke(this, 'GetUserJob', {
      lambdaFunction: props.getUser,
    });

    const getBudget = new LambdaInvoke(this, 'GetBudgetJob', {
      lambdaFunction: props.getBudget,
      payload: TaskInput.fromObject({
        arguments: {
          priceId: JsonPath.stringAt('$.input.priceId'),
        },
      }),
    });

    const getCampaign = new LambdaInvoke(this, 'GetCampaignJob', {
      lambdaFunction: props.getCampaign,
      payload: TaskInput.fromObject({
        arguments: {
          campaignId: JsonPath.stringAt('$.input.campaignId'),
          includeGroup: true,
        },
      }),
    });

    const createFacebookCampaign = new LambdaInvoke(
      this,
      'CreateFacebookCampaign',
      {
        lambdaFunction: props.createFacebookCampaign,
        payload: TaskInput.fromObject({
          arguments: {
            campaign: JsonPath.stringAt('$.campaign.Payload'),
            budget: JsonPath.stringAt('$.budgetOption.Payload.value'),
            serviceFee: JsonPath.stringAt('$.budgetOption.Payload.serviceFee'),
          },
        }),
        resultPath: '$.campaignRemoteId',
      }
    );

    const updateCampaignRemoteId = new LambdaInvoke(
      this,
      'UpdateCampaignRemoteId',
      {
        lambdaFunction: props.updateCampaign,
        resultPath: '$.campaign',
        payload: TaskInput.fromObject({
          arguments: {
            id: JsonPath.stringAt('$.campaign.Payload.id'),
            remoteId: JsonPath.stringAt('$.campaignRemoteId.Payload'),
          },
        }),
      }
    );

    const getStoreAudience = new LambdaInvoke(this, 'GetStoreAudience', {
      lambdaFunction: props.getStoreAudience,
      resultPath: '$.storeAudience',
      payload: TaskInput.fromObject({
        arguments: {
          storeId: JsonPath.stringAt('$.store.Payload.id'),
        },
      }),
    });

    const getSharedAudience = new LambdaInvoke(this, 'GetSharedAudience', {
      lambdaFunction: props.getSharedAudience,
      resultPath: '$.sharedAudience',
      payload: TaskInput.fromObject({
        arguments: {
          store: JsonPath.stringAt('$.store.Payload'),
        },
      }),
    });

    const createFacebookAds = new LambdaInvoke(this, 'CreateFacebookAds', {
      lambdaFunction: props.createFacebookAds,
      resultPath: '$.createAdSets',
      payload: TaskInput.fromObject({
        arguments: {
          campaignRemoteId: JsonPath.stringAt('$.campaign.Payload.remoteId'),
          storeAudience: JsonPath.stringAt('$.storeAudience.Payload'),
          sharedAudience: JsonPath.stringAt('$.sharedAudience.Payload'),
          content: JsonPath.stringAt('$.socialContent.Payload'),
          storeId: JsonPath.stringAt('$.store.Payload.id'),
          address: JsonPath.stringAt('$.store.Payload.address'),
          addressLatLng: JsonPath.stringAt('$.storeAddressLatLng.Payload'),
        },
      }),
    });

    const saveAdSets = new LambdaInvoke(this, 'SaveAdSets', {
      lambdaFunction: props.saveAdSets,
      resultPath: '$.adSets',
      payload: TaskInput.fromObject({
        arguments: {
          adSets: JsonPath.stringAt('$.createAdSets.Payload'),
          campaignId: JsonPath.stringAt('$.campaign.Payload.id'),
        },
      }),
    });

    const getPaymentStatus = new LambdaInvoke(this, 'GetPaymentStatus', {
      lambdaFunction: props.getPaymentStatus,
      resultPath: '$.paymentStatus',
      payload: TaskInput.fromObject({
        subscriptionId: JsonPath.stringAt('$.campaign.Payload.paymentId'),
      }),
    });

    const updateCampaignStatuses = new LambdaInvoke(
      this,
      'UpdateCampaignStatuses',
      {
        lambdaFunction: props.updateCampaign,
        resultPath: '$.campaign',
        payload: TaskInput.fromObject({
          arguments: {
            id: JsonPath.stringAt('$.campaign.Payload.id'),
            paymentStatus: JsonPath.stringAt('$.paymentStatus.Payload'),
          },
        }),
      }
    );

    const campaignCreated = new LambdaInvoke(this, 'Send info to zapier', {
      lambdaFunction: props.campaignCreateTelemetry,
      resultPath: JsonPath.DISCARD,
      payload: TaskInput.fromObject({
        arguments: {
          user: JsonPath.stringAt('$.user.Payload'),
          campaign: JsonPath.stringAt('$.campaign.Payload'),
          location: JsonPath.stringAt('$.store.Payload.address'),
        },
      }),
    });

    const succeed = new Succeed(this, 'End', {
      outputPath: '$',
    });

    const logGroup = new StepFunctionsLogGroup(this, 'InitializeCampaignGroup');

    const definition = new Parallel(this, 'Get Data', {
      resultPath: '$.data',
    })
      .branch(getContent)
      .branch(getStore)
      .branch(getBudget)
      .branch(getUser)
      .branch(getCampaign)
      .next(
        new Pass(this, 'Data State', {
          parameters: {
            'input.$': '$.input',
            'socialContent.$': '$.data[0]',
            'store.$': '$.data[1]',
            'budgetOption.$': '$.data[2]',
            'user.$': '$.data[3]',
            'campaign.$': '$.data[4]',
          },
        })
      )
      .next(getStoreAddressLatLng)
      .next(createFacebookCampaign)
      .next(updateCampaignRemoteId)
      .next(getStoreAudience)
      .next(getSharedAudience)
      .next(createFacebookAds)
      .next(saveAdSets)
      .next(getPaymentStatus)
      .next(updateCampaignStatuses)
      .next(
        campaignCreated.addCatch(succeed, {
          resultPath: JsonPath.DISCARD,
        })
      )
      .next(succeed);

    this.state = new StateMachine(this, 'InitializeCampaignStateMachine', {
      definition,
      timeout: Duration.minutes(5),
      stateMachineType: StateMachineType.STANDARD,
      logs: {
        destination: logGroup,
        level: LogLevel.ALL,
      },
    });
  }
}

export default InitializeCampaign;
