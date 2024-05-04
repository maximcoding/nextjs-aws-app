import { Duration, NestedStack } from 'aws-cdk-lib';
import { ISecurityGroup, IVpc } from 'aws-cdk-lib/aws-ec2';
import { IFunction, Runtime } from 'aws-cdk-lib/aws-lambda';
import { Construct } from 'constructs';
import ECS from '../../constructs/ECS';
import { TriggerStepFunction } from '../../constructs/Lambdas/Functions/TriggerStepFunction';
import CreateAudiencesForStore from '../../constructs/States/CreateAudiencesForStore';
import CreateCampaignSteps from '../../constructs/States/CreateCampaign';
import EditCampaignContentSteps from '../../constructs/States/CampaignContent/EditCampaignContent';
import FetchCampaignStatisticsSteps from '../../constructs/States/FetchCampaignStatistics';
import FetchCampaignsStatisticsSteps from '../../constructs/States/FetchCampaignsStatistics';
import GetCloverDataSteps from '../../constructs/States/GetCloverData';
import GetSocialContentSteps from '../../constructs/States/GetSocialContent';
import GetSocialPagesSteps from '../../constructs/States/GetSocialPages';
import GetSquareCustomersSteps from '../../constructs/States/GetSquareData/GetSquareCustomers';
import GetSquareOrdersSteps from '../../constructs/States/GetSquareData/GetSquareOrders';
import SaveSquareCustomersSteps from '../../constructs/States/GetSquareData/SaveSquareCustomers';
import SaveSquareOrderSteps from '../../constructs/States/GetSquareData/SaveSquareOrders';
import HandleStripeNotification from '../../constructs/States/HandleStripeNotification';
import InitializeCampaign from '../../constructs/States/InitializeCampaign';
import ManualAddStore from '../../constructs/States/ManualAddStore';
import PauseCampaign from '../../constructs/States/PauseCampaign';
import RefreshSquareTokenSteps from '../../constructs/States/RefreshSquareToken';
import RefreshStoresTokensSteps from '../../constructs/States/RefreshStoresTokens';
import SaveSocialContentSteps from '../../constructs/States/SaveSocialContent';
import SetSocialPageSteps from '../../constructs/States/SetSocialPageSteps';
import SetupStripeIntent from '../../constructs/States/SetupStripeIntent';
import UpdateSharedAudiencesSteps from '../../constructs/States/UpdateSharedAudiences';
import UpdateStoreAudiencesSteps from '../../constructs/States/UpdateStoreAudience';
import UpdateStoresAudiencesSteps from '../../constructs/States/UpdateStoresAudiences';
import GetSquareDataSteps from '../../constructs/States/GetSquareData/GetSquareData';
import LambdasStack from './Lambdas';
import EditCampaignBudgetSteps from '../../constructs/States/EditCampaignBudget';
import LambdaPolicies from '../../constructs/Lambdas/LambdaPolicies';
import AutoUpdateCampaignContentSteps from '../../constructs/States/CampaignContent/UpdateGroupCampaigns';
import UpdateCampaignContentSteps from '../../constructs/States/CampaignContent/UpdateCampaignContent';
import UpdateGroupCampaignsSteps from '../../constructs/States/CampaignContent/UpdateGroupCampaigns';
import HandleFacebookNotification from '../../constructs/States/HandleFacebookNotification';
import { CryptoLayer } from '../../constructs/Lambdas/Layers/CryptoLayer';

type StatesStackProps = {
  vpc: IVpc;
  lambdas: LambdasStack;
  lambdaPolicies: LambdaPolicies;
  ecsTasks: ECS;
  defaultSecurityGroup: ISecurityGroup;
  cryptoLayer: CryptoLayer;
};

export default class StatesStack extends NestedStack {
  // triggers
  public readonly triggerGetSquareData: IFunction;
  public readonly triggerCreateCampaign: IFunction;
  public readonly triggerSetupStripeIntent: IFunction;
  public readonly triggerInitializeCampaign: IFunction;
  public readonly triggerPauseCampaign: IFunction;
  public readonly triggerHandleStripeNotification: IFunction;
  public readonly triggerGetSocialContent: IFunction;
  public readonly triggerSaveSocialContent: IFunction;
  public readonly triggerGetSocialPages: IFunction;
  public readonly triggerSetSocialPage: IFunction;
  public readonly triggerManualAddStore: IFunction;
  public readonly triggerEditCampaignContent: IFunction;
  public readonly triggerEditCampaignBudget: IFunction;
  public readonly triggerHandleFacebookPagesNotification: IFunction;
  public readonly triggerUpdateCampaignContent: IFunction;

  // states
  public readonly fetchCampaignStatisticsState: FetchCampaignStatisticsSteps;
  public readonly fetchCampaignsStatisticsState: FetchCampaignsStatisticsSteps;
  public readonly getSocialPagesState: GetSocialPagesSteps;
  public readonly setSocialPageState: SetSocialPageSteps;
  public readonly manualAddStoreState: ManualAddStore;
  public readonly createAudiencesForStoreState: CreateAudiencesForStore;
  public readonly updateSharedAudiences: UpdateSharedAudiencesSteps;
  public readonly refreshSquareTokenState: RefreshSquareTokenSteps;
  public readonly refreshStoresTokens: RefreshStoresTokensSteps;
  public readonly updateStoreAudiences: UpdateStoreAudiencesSteps;
  public readonly updateStoresAudiences: UpdateStoresAudiencesSteps;
  public readonly editCampaignContent: EditCampaignContentSteps;
  public readonly updateCampaignContent: UpdateCampaignContentSteps;
  public readonly autoUpdateCampaignContent: AutoUpdateCampaignContentSteps;
  public readonly editCampaignBudget: EditCampaignBudgetSteps;
  public readonly getCloverDataState: GetCloverDataSteps;
  public readonly updateGroupCampaigns: UpdateGroupCampaignsSteps;
  public readonly handleFacebookPagesNotification: HandleFacebookNotification;

  constructor(scope: Construct, id: string, props: StatesStackProps) {
    super(scope, id);
    const {
      lambdas,
      ecsTasks,
      vpc,
      lambdaPolicies,
      defaultSecurityGroup,
      cryptoLayer,
    } = props;

    const {
      squareLambdas,
      orderLambdas,
      consumerLambdas,
      socialLambdas,
      campaignLambdas,
      stripeLambdas,
      userLambdas,
      groupLambdas,
      statisticsLambdas,
      audienceLambdas,
      storeLambdas,
      adSetLambdas,
      posLambdas,
      commonLambdas,
      lambdaLayers,
      telemetryLambdas,
    } = lambdas;

    // Start GetSquareData
    const saveSquareOrders = new SaveSquareOrderSteps(
      this,
      'SaveSquareOrders',
      {
        saveSquareOrders: orderLambdas.createOrders,
        saveOrdersPosData: orderLambdas.saveOrdersPosData,
        extendCreateOrdersWithId: orderLambdas.extendCreateOrdersWithId,
      }
    );

    const getSquareOrders = new GetSquareOrdersSteps(this, 'GetSquareOrders', {
      getStore: storeLambdas.getStore,
      getSquareOrders: squareLambdas.getOrders,
      saveSquareOrders: saveSquareOrders.state,
    });

    const saveSquareCustomers = new SaveSquareCustomersSteps(
      this,
      'SaveSquareCustomers',
      {
        saveSquareCustomers: consumerLambdas.createConsumers,
        extendCreateConsumersWithId:
          consumerLambdas.extendCreateConsumersWithId,
        saveConsumersPosData: consumerLambdas.saveConsumersPosData,
      }
    );

    const getSquareCustomers = new GetSquareCustomersSteps(
      this,
      'GetSquareCustomers',
      {
        getStore: storeLambdas.getStore,
        getSquareCustomers: squareLambdas.getCustomers,
        saveSquareCustomer: saveSquareCustomers.state,
        getSquareOrders: getSquareOrders.state,
      }
    );

    const getSquareDataSteps = new GetSquareDataSteps(
      this,
      'GetSquareDataSteps',
      {
        getSquareConsumers: getSquareCustomers.state,
      }
    );
    // End GetSquareDate

    this.triggerGetSquareData = new TriggerStepFunction(
      this,
      'triggerGetSquareData',
      {
        entry: './src/lambda/states/triggerGetSquareData/index.ts',
        memorySize: 256,
        timeout: Duration.minutes(1.5),
        runtime: Runtime.NODEJS_16_X,
        stateMachineArn: getSquareDataSteps.state.stateMachineArn,
        stepFunctionsExecutionPolicy:
          lambdaPolicies.stepFunctionExecutionPolicy,
        accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
        systemManagerLayer: lambdaLayers.systemManagerLayer,
        vpc,
        outboundSecurityGroups: [defaultSecurityGroup],
      }
    );

    const pauseCampaign = new PauseCampaign(this, 'PauseCampaignSteps', {
      getCampaign: campaignLambdas.getCampaign,
      pauseFacebookCampaign: campaignLambdas.pauseFacebookCampaign,
      cancelStripeSubscription: stripeLambdas.cancelSubscription,
      updateCampaign: campaignLambdas.updateCampaign,
    });

    this.triggerPauseCampaign = new TriggerStepFunction(
      this,
      'triggerPauseCampaign',
      {
        entry: './src/lambda/states/triggerPauseCampaign/index.ts',
        memorySize: 256,
        timeout: Duration.minutes(1.5),
        runtime: Runtime.NODEJS_16_X,
        stateMachineArn: pauseCampaign.state.stateMachineArn,
        stepFunctionsExecutionPolicy:
          lambdaPolicies.stepFunctionExecutionPolicy,
        accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
        systemManagerLayer: lambdaLayers.systemManagerLayer,
        vpc,
        outboundSecurityGroups: [defaultSecurityGroup],
      }
    );

    const initializeCampaign = new InitializeCampaign(
      this,
      'InitializeCampaignSteps',
      {
        getBudget: stripeLambdas.getBudgetOption,
        getUser: userLambdas.getUser,
        getContent: socialLambdas.getStoredSocialContent,
        getStore: storeLambdas.getStore,
        createFacebookCampaign: campaignLambdas.createFacebookCampaign,
        createFacebookAds: campaignLambdas.createFacebookAds,
        getCampaign: campaignLambdas.getCampaign,
        updateCampaign: campaignLambdas.updateCampaign,
        getPaymentStatus: stripeLambdas.getPaymentStatus,
        getSharedAudience: audienceLambdas.getSharedAudience,
        getStoreAudience: audienceLambdas.getStoreAudience,
        saveAdSets: adSetLambdas.saveAdSets,
        getAddressLatLng: commonLambdas.getAddressLatLng,
        campaignCreateTelemetry: telemetryLambdas.campaignCreated,
      }
    );

    this.triggerInitializeCampaign = new TriggerStepFunction(
      this,
      'triggerInitializeCampaign',
      {
        entry: './src/lambda/states/triggerInitializeCampaign/index.ts',
        memorySize: 256,
        timeout: Duration.minutes(1.5),
        runtime: Runtime.NODEJS_16_X,
        stateMachineArn: initializeCampaign.state.stateMachineArn,
        stepFunctionsExecutionPolicy:
          lambdaPolicies.stepFunctionExecutionPolicy,
        accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
        systemManagerLayer: lambdaLayers.systemManagerLayer,
        vpc,
        outboundSecurityGroups: [defaultSecurityGroup],
      }
    );

    const createCampaignSteps = new CreateCampaignSteps(
      this,
      'CreateCampaignSteps',
      {
        getUser: userLambdas.getUser,
        getBudget: stripeLambdas.getBudgetOption,
        createCampaignInDb: campaignLambdas.createCampaignInDb,
        createSubscription: stripeLambdas.createSubscription,
        triggerInitializeCampaign: this.triggerInitializeCampaign,
      }
    );

    this.triggerCreateCampaign = new TriggerStepFunction(
      this,
      'triggerCreateCampaign',
      {
        entry: './src/lambda/states/triggerCreateCampaign/index.ts',
        memorySize: 256,
        timeout: Duration.minutes(1.5),
        runtime: Runtime.NODEJS_16_X,
        stateMachineArn: createCampaignSteps.state.stateMachineArn,
        stepFunctionsExecutionPolicy:
          lambdaPolicies.stepFunctionExecutionPolicy,
        accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
        systemManagerLayer: lambdaLayers.systemManagerLayer,
        vpc,
        outboundSecurityGroups: [defaultSecurityGroup],
      }
    );

    const setupStripeIntent = new SetupStripeIntent(
      this,
      'SetupStripeIntentSteps',
      {
        getUser: userLambdas.getUser,
        createStripeCustomer: stripeLambdas.createCustomer,
        updateUser: userLambdas.updateUser,
        createSetupIntent: stripeLambdas.createSetupIntent,
      }
    );

    this.triggerSetupStripeIntent = new TriggerStepFunction(
      this,
      'triggerSetupStripeIntent',
      {
        entry: './src/lambda/states/triggerSetupStripeIntent/index.ts',
        memorySize: 256,
        timeout: Duration.minutes(1.5),
        runtime: Runtime.NODEJS_16_X,
        stateMachineArn: setupStripeIntent.state.stateMachineArn,
        stepFunctionsExecutionPolicy:
          lambdaPolicies.stepFunctionExecutionPolicy,
        accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
        systemManagerLayer: lambdaLayers.systemManagerLayer,
        vpc,
        outboundSecurityGroups: [defaultSecurityGroup],
      }
    );

    const handleStripeNotification = new HandleStripeNotification(
      this,
      'HandleStripeNotification',
      {
        getCampaignBy: campaignLambdas.getCampaignBy,
        pauseCampaign: this.triggerPauseCampaign,
        adjustCampaignBudget: campaignLambdas.adjustCampaignBudget,
        updateCampaign: campaignLambdas.updateCampaign,
        subscriptionCreated: telemetryLambdas.subscriptionCreated,
        extendAdSets: campaignLambdas.extendFacebookAdSets,
      }
    );

    this.triggerHandleStripeNotification = new TriggerStepFunction(
      this,
      'triggerHandleStripeNotification',
      {
        entry: './src/lambda/states/triggerHandleStripeNotification/index.ts',
        memorySize: 256,
        timeout: Duration.minutes(1.5),
        runtime: Runtime.NODEJS_16_X,
        stateMachineArn: handleStripeNotification.state.stateMachineArn,
        stepFunctionsExecutionPolicy:
          lambdaPolicies.stepFunctionExecutionPolicy,
        accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
        systemManagerLayer: lambdaLayers.systemManagerLayer,
        vpc,
        outboundSecurityGroups: [defaultSecurityGroup],
      }
    );

    const saveSocialContentSteps = new SaveSocialContentSteps(
      this,
      'SaveSocialContentSteps',
      {
        upsertSocialContent: socialLambdas.upsertSocialContent,
      }
    );

    this.triggerSaveSocialContent = new TriggerStepFunction(
      this,
      'triggerSaveSocialContent',
      {
        entry: './src/lambda/states/triggerSaveSocialContent/index.ts',
        memorySize: 256,
        timeout: Duration.minutes(1.5),
        runtime: Runtime.NODEJS_16_X,
        stateMachineArn: saveSocialContentSteps.state.stateMachineArn,
        stepFunctionsExecutionPolicy:
          lambdaPolicies.stepFunctionExecutionPolicy,
        accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
        systemManagerLayer: lambdaLayers.systemManagerLayer,
        vpc,
        outboundSecurityGroups: [defaultSecurityGroup],
      }
    );

    const getSocialContentSteps = new GetSocialContentSteps(
      this,
      'GetSocialContentSteps',
      {
        getGroupSocials: groupLambdas.getGroupSocials,
        getFacebookContent: socialLambdas.getFacebookPagePosts,
        getInstagramContent: socialLambdas.getInstagramMedia,
        triggerSaveSocialContent: this.triggerSaveSocialContent,
      }
    );

    this.triggerGetSocialContent = new TriggerStepFunction(
      this,
      'triggerGetSocialContent',
      {
        entry: './src/lambda/states/triggerGetSocialContent/index.ts',
        memorySize: 256,
        timeout: Duration.minutes(1.5),
        runtime: Runtime.NODEJS_16_X,
        stateMachineArn: getSocialContentSteps.state.stateMachineArn,
        stepFunctionsExecutionPolicy:
          lambdaPolicies.stepFunctionExecutionPolicy,
        accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
        systemManagerLayer: lambdaLayers.systemManagerLayer,
        vpc,
        outboundSecurityGroups: [defaultSecurityGroup],
      }
    );

    this.fetchCampaignStatisticsState = new FetchCampaignStatisticsSteps(
      this,
      'FetchCampaignStatistics',
      {
        getCampaign: campaignLambdas.getCampaign,
        fetchAudienceStatistics: statisticsLambdas.fetchAudienceStatistics,
        getCommercialStatistics: statisticsLambdas.getCommercialStatistics,
        saveCampaignStatistics: statisticsLambdas.saveCampaignStatistics,
        fetchSummaries: statisticsLambdas.fetchSummaries,
      }
    );

    this.fetchCampaignsStatisticsState = new FetchCampaignsStatisticsSteps(
      this,
      'FetchCampaignsStatistics',
      {
        getCampaignsBy: campaignLambdas.getCampaignsBy,
        getStatisticsDate: statisticsLambdas.chooseStatisticsDate,
        fetchCampaignStatisticsState: this.fetchCampaignStatisticsState.state,
      }
    );

    this.getSocialPagesState = new GetSocialPagesSteps(
      this,
      'GetSocialPagesSteps',
      {
        getSocial: socialLambdas.getSocial,
        getFacebookPages: socialLambdas.getFacebookPages,
      }
    );

    this.triggerGetSocialPages = new TriggerStepFunction(
      this,
      'triggerGetSocialPages',
      {
        entry: './src/lambda/states/triggerGetSocialPages/index.ts',
        memorySize: 256,
        timeout: Duration.minutes(1.5),
        runtime: Runtime.NODEJS_16_X,
        stateMachineArn: this.getSocialPagesState.state.stateMachineArn,
        stepFunctionsExecutionPolicy:
          lambdaPolicies.stepFunctionExecutionPolicy,
        accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
        systemManagerLayer: lambdaLayers.systemManagerLayer,
        vpc,
        outboundSecurityGroups: [defaultSecurityGroup],
      }
    );

    this.setSocialPageState = new SetSocialPageSteps(
      this,
      'SetSocialPageSteps',
      {
        getSocial: socialLambdas.getSocial,
        setFacebookPage: socialLambdas.setFacebookPage,
        saveSocial: socialLambdas.saveSocial,
        setInstagramPage: socialLambdas.setInstagramPage,
        saveAvatarFromUrl: socialLambdas.saveAvatarFromUrl,
        updateGroup: groupLambdas.updateGroup,
        subscribeToFacebookWebhooks: socialLambdas.subscribeToFacebookWebhooks,
        telemetryPageSelected: telemetryLambdas.pageSelected,
        connectToPlaceholder: socialLambdas.connectToPlaceholder,
      }
    );

    this.triggerSetSocialPage = new TriggerStepFunction(
      this,
      'triggerSetSocialPage',
      {
        entry: './src/lambda/states/triggerSetSocialPage/index.ts',
        memorySize: 256,
        timeout: Duration.minutes(1.5),
        runtime: Runtime.NODEJS_16_X,
        stateMachineArn: this.setSocialPageState.state.stateMachineArn,
        stepFunctionsExecutionPolicy:
          lambdaPolicies.stepFunctionExecutionPolicy,
        accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
        systemManagerLayer: lambdaLayers.systemManagerLayer,
        vpc,
        outboundSecurityGroups: [defaultSecurityGroup],
      }
    );

    this.createAudiencesForStoreState = new CreateAudiencesForStore(
      this,
      'CreateAudiencesForStore',
      {
        createFacebookAudience: audienceLambdas.createFacebookAudience,
        saveStoreAudience: audienceLambdas.saveStoreAudience,
        findMissingSharedAudiences: audienceLambdas.findMissingSharedAudiences,
        saveSharedAudience: audienceLambdas.saveSharedAudience,
      }
    );

    this.manualAddStoreState = new ManualAddStore(this, 'ManualAddStore', {
      manualAddStore: storeLambdas.manualAddStore,
      createStoreAndSharedAudience: this.createAudiencesForStoreState.state,
      storeAdded: telemetryLambdas.manualConnect,
    });

    this.triggerManualAddStore = new TriggerStepFunction(
      this,
      'triggerManualAddStore',
      {
        entry: './src/lambda/states/triggerManualAddStore/index.ts',
        memorySize: 256,
        timeout: Duration.minutes(1.5),
        runtime: Runtime.NODEJS_16_X,
        stateMachineArn: this.manualAddStoreState.state.stateMachineArn,
        stepFunctionsExecutionPolicy:
          lambdaPolicies.stepFunctionExecutionPolicy,
        accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
        systemManagerLayer: lambdaLayers.systemManagerLayer,
        vpc,
        outboundSecurityGroups: [defaultSecurityGroup],
      }
    );

    this.updateSharedAudiences = new UpdateSharedAudiencesSteps(
      this,
      'UpdateSharedAudiences',
      {
        chooseUpdateDate: audienceLambdas.chooseUpdateDate,
        getSharedAudiences: audienceLambdas.getSharedAudiences,
        getConsumers: consumerLambdas.getConsumersBy,
        addConsumersToSharedFBAudiences:
          audienceLambdas.addConsumersToSharedFBAudiences,
        updateSharedAudiences: audienceLambdas.updateSharedAudiences,
      }
    );

    this.refreshSquareTokenState = new RefreshSquareTokenSteps(
      this,
      'RefreshSquareTokenState',
      {
        refreshToken: squareLambdas.refreshSquareToken,
        updatePos: posLambdas.updatePos,
      }
    );

    this.refreshStoresTokens = new RefreshStoresTokensSteps(
      this,
      'RefreshStoresTokensState',
      {
        getStoresBy: storeLambdas.getStoresBy,
        refreshSquareToken: this.refreshSquareTokenState.state,
      }
    );

    this.updateStoreAudiences = new UpdateStoreAudiencesSteps(
      this,
      'UpdateStoreAudiencesSteps',
      {
        getStoreAudiences: audienceLambdas.getStoreAudiences,
        getNewConsumersForStore: consumerLambdas.getNewConsumersForStore,
        addConsumersToStoreFBAudiences:
          audienceLambdas.addConsumersToStoreFBAudiences,
        updateStoreAudiences: audienceLambdas.updateStoreAudiences,
      }
    );

    this.updateStoresAudiences = new UpdateStoresAudiencesSteps(
      this,
      'UpdateStoresAudiencesSteps',
      {
        chooseUpdateDate: audienceLambdas.chooseUpdateDate,
        getStoresBy: storeLambdas.getStoresBy,
        updateStoreAudience: this.updateStoreAudiences.state,
      }
    );

    this.updateCampaignContent = new UpdateCampaignContentSteps(
      this,
      'UpdateCampaignContentSteps',
      {
        getCampaign: campaignLambdas.getCampaign,
        editCampaignContent: campaignLambdas.editCampaignContent,
        updateAds: adSetLambdas.updateAds,
        getCampaignContent: campaignLambdas.getCampaignContent,
        contentSelectedTelemetry: telemetryLambdas.contentSelected,
      }
    );

    this.updateGroupCampaigns = new UpdateGroupCampaignsSteps(
      this,
      'UpdateGroupCampaignsSteps',
      {
        getLatestSocialContentForGroup:
          socialLambdas.getLatestSocialContentForGroup,
        getCampaignsBy: campaignLambdas.getCampaignsBy,
        updateCampaignContent: this.updateCampaignContent.state,
      }
    );

    this.triggerUpdateCampaignContent = new TriggerStepFunction(
      this,
      'triggerUpdateCampaignContent',
      {
        entry: './src/lambda/states/triggerUpdateCampaignContent/index.ts',
        memorySize: 256,
        timeout: Duration.minutes(1.5),
        runtime: Runtime.NODEJS_16_X,
        stateMachineArn: this.updateCampaignContent.state.stateMachineArn,
        stepFunctionsExecutionPolicy:
          lambdaPolicies.stepFunctionExecutionPolicy,
        accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
        systemManagerLayer: lambdaLayers.systemManagerLayer,
        outboundSecurityGroups: [defaultSecurityGroup],
        vpc,
      }
    );

    this.editCampaignContent = new EditCampaignContentSteps(
      this,
      'EditCampaignContentSteps',
      {
        getStoredSocialContent: socialLambdas.getStoredSocialContent,
        triggerUpdateCampaignContent: this.triggerUpdateCampaignContent,
      }
    );

    this.handleFacebookPagesNotification = new HandleFacebookNotification(
      this,
      'HandleFacebookNotification',
      {
        getGroupsBy: groupLambdas.getGroupsBy,
        updateGroupCampaigns: this.updateGroupCampaigns.state,
      }
    );

    this.triggerHandleFacebookPagesNotification = new TriggerStepFunction(
      this,
      'triggerHandleFacebookPagesNotification',
      {
        entry:
          './src/lambda/states/triggerHandleFacebookPagesNotification/index.ts',
        memorySize: 256,
        timeout: Duration.minutes(1.5),
        runtime: Runtime.NODEJS_16_X,
        stateMachineArn:
          this.handleFacebookPagesNotification.state.stateMachineArn,
        stepFunctionsExecutionPolicy:
          lambdaPolicies.stepFunctionExecutionPolicy,
        accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
        systemManagerLayer: lambdaLayers.systemManagerLayer,
        layers: [cryptoLayer],
        outboundSecurityGroups: [defaultSecurityGroup],
        vpc,
      }
    );

    this.triggerEditCampaignContent = new TriggerStepFunction(
      this,
      'triggerEditCampaignContent',
      {
        entry: './src/lambda/states/triggerEditCampaignContent/index.ts',
        memorySize: 256,
        timeout: Duration.minutes(1.5),
        runtime: Runtime.NODEJS_16_X,
        stateMachineArn: this.editCampaignContent.state.stateMachineArn,
        stepFunctionsExecutionPolicy:
          lambdaPolicies.stepFunctionExecutionPolicy,
        systemManagerLayer: lambdaLayers.systemManagerLayer,
        accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
        vpc,
        outboundSecurityGroups: [defaultSecurityGroup],
      }
    );

    this.getCloverDataState = new GetCloverDataSteps(
      this,
      'GetCloverDataState',
      {
        getCloverDataTaskFactory: ecsTasks.getCloverDataTaskFactory,
      }
    );

    this.editCampaignBudget = new EditCampaignBudgetSteps(
      this,
      'EditCampaignBudgetSteps',
      {
        getUser: userLambdas.getUser,
        getBudgetOption: stripeLambdas.getBudgetOption,
        getCampaign: campaignLambdas.getCampaign,
        updateCampaign: campaignLambdas.updateCampaign,
        updateSubscription: stripeLambdas.updateSubscription,
      }
    );

    this.triggerEditCampaignBudget = new TriggerStepFunction(
      this,
      'triggerEditBudgetContent',
      {
        entry: './src/lambda/states/triggerEditCampaignBudget/index.ts',
        memorySize: 256,
        timeout: Duration.minutes(1.5),
        runtime: Runtime.NODEJS_16_X,
        stateMachineArn: this.editCampaignBudget.state.stateMachineArn,
        stepFunctionsExecutionPolicy:
          lambdaPolicies.stepFunctionExecutionPolicy,
        systemManagerLayer: lambdaLayers.systemManagerLayer,
        accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
        vpc,
        outboundSecurityGroups: [defaultSecurityGroup],
      }
    );
  }
}
