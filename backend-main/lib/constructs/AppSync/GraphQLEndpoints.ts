import { Duration } from 'aws-cdk-lib';
import { Runtime } from 'aws-cdk-lib/aws-lambda';
import { Construct } from 'constructs';
import { TriggerStepFunction } from '../Lambdas/Functions/TriggerStepFunction';
import CreateUserSteps from '../States/CreateUser';
import GraphQLApi from './GraphQLApi';
import { UserPool, UserPoolOperation } from 'aws-cdk-lib/aws-cognito';
import AddFacebookTokenSteps from '../States/AddFacebookToken';
import AddInstagramTokenSteps from '../States/AddInstagramToken';
import UserLambdas from '../Lambdas/User';
import SocialLambdas from '../Lambdas/Social';
import GroupLambdas from '../Lambdas/Group';
import CampaignLambdas from '../Lambdas/Campaign';
import CsrpLambdas from '../Lambdas/Csrp';
import PosLambdas from '../Lambdas/Pos';
import UpdatePosLocationIdSteps from '../States/UpdatePosLocationId';
import LambdaPolicies from '../Lambdas/LambdaPolicies';
import GetSquareStoresLocationsSteps from '../States/GetSquareStoresLocations';
import SquareLambdas from '../Lambdas/Square';
import StoreLambdas from '../Lambdas/Store';
import StripeLambdas from '../Lambdas/Stripe';
import GetStoreLocationSteps from '../States/GetStoreLocation';
import { LambdaLayers } from '../Lambdas/Layers';
import { ISecurityGroup, IVpc } from 'aws-cdk-lib/aws-ec2';
import StatesStack from '../../stacks/App/States';
import LegacyPosLambdas from '../Lambdas/LegacyPos';
import UpdateStoreLocationIdSteps from '../States/UpdateStoreLocationId';
import TelemetryLambdas from '../Lambdas/Telemetry';
import StatisticsLambdas from '../Lambdas/Statistics';

interface GraphQLEndpointsProps {
  graphqlApi: GraphQLApi;
  userPool: UserPool;
  userLambdas: UserLambdas;
  socialLambdas: SocialLambdas;
  groupLambdas: GroupLambdas;
  campaignLambdas: CampaignLambdas;
  csrpLambdas: CsrpLambdas;
  posLambdas: PosLambdas;
  stateLambdas: StatesStack;
  squareLambdas: SquareLambdas;
  storeLambdas: StoreLambdas;
  stripeLambdas: StripeLambdas;
  legacyPosLambdas: LegacyPosLambdas;
  lambdaPolicies: LambdaPolicies;
  lambdaLayers: LambdaLayers;
  vpc: IVpc;
  defaultSecurityGroup: ISecurityGroup;
  telemetryLambdas: TelemetryLambdas;
  statisticsLambdas: StatisticsLambdas;
}

// This file is bloating rapidly. Think about separating it

export default class GraphQLEndpoints extends Construct {
  constructor(scope: Construct, id: string, props: GraphQLEndpointsProps) {
    super(scope, id);

    const {
      userLambdas,
      socialLambdas,
      groupLambdas,
      csrpLambdas,
      graphqlApi,
      userPool,
      posLambdas,
      stateLambdas,
      squareLambdas,
      storeLambdas,
      stripeLambdas,
      campaignLambdas,
      legacyPosLambdas,
      lambdaPolicies,
      lambdaLayers,
      vpc,
      defaultSecurityGroup,
      telemetryLambdas,
      statisticsLambdas,
    } = props;

    const createUserSteps = new CreateUserSteps(scope, 'CreateUserSteps', {
      createUser: userLambdas.createUser,
      assignUser: userLambdas.assignUser,
      createUserTelemetry: telemetryLambdas.createUser,
    });

    const triggerCreateUserFn = new TriggerStepFunction(
      scope,
      'triggerCreateUser',
      {
        entry: './src/lambda/states/triggerCreateUser/index.ts',
        memorySize: 256,
        timeout: Duration.minutes(1.5),
        runtime: Runtime.NODEJS_16_X,
        stateMachineArn: createUserSteps.state.stateMachineArn,
        stepFunctionsExecutionPolicy:
          lambdaPolicies.stepFunctionExecutionPolicy,
        accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
        systemManagerLayer: lambdaLayers.systemManagerLayer,
        vpc,
        outboundSecurityGroups: [defaultSecurityGroup],
      }
    );

    /*
      Cognito triggers MUST end up withing 5 seconds, or they are going to be retried. Hence - create user steps are asynchronous
      src: https://docs.aws.amazon.com/cognito/latest/developerguide/cognito-user-identity-pools-working-with-aws-lambda-triggers.html#important-lambda-considerations
    */
    userPool.addTrigger(UserPoolOperation.PRE_SIGN_UP, triggerCreateUserFn);

    graphqlApi.addLambdaAsResolver({
      lambda: userLambdas.getUser,
      name: 'getCurrentUserDS',
      typeName: 'Query',
      fieldName: 'getProfile',
    });

    graphqlApi.addLambdaAsResolver({
      lambda: userLambdas.updateUser,
      name: 'updateUserDS',
      typeName: 'Mutation',
      fieldName: 'updateProfile',
    });

    const addFacebookTokenSteps = new AddFacebookTokenSteps(
      scope,
      'AddFacebookTokenSteps',
      {
        connectToFacebookBusiness: socialLambdas.connectToFacebookBusiness,
        createGroup: groupLambdas.createGroup,
        getGroup: groupLambdas.getGroup,
        saveSocial: socialLambdas.saveSocial,
        saveAvatarFromUrl: socialLambdas.saveAvatarFromUrl,
        updateGroup: groupLambdas.updateGroup,
        subscribeToFacebookWebhooks: socialLambdas.subscribeToFacebookWebhooks,
      }
    );

    // Deprecated with RUL-40 (v0.0.23)
    const updatePosLocationIdSteps = new UpdatePosLocationIdSteps(
      scope,
      'UpdatePosLocationIdSteps',
      {
        updatePosLocationId: posLambdas.updatePosLocationId,
        triggerGetSquareData: stateLambdas.triggerGetSquareData,
        getLocations: squareLambdas.getLocations,
        getStore: storeLambdas.getStore,
        createStoreAndSharedAudience:
          stateLambdas.createAudiencesForStoreState.state,
      }
    );

    // Deprecated with RUL-40 (v0.0.23)
    const triggerUpdatePosLocationId = new TriggerStepFunction(
      scope,
      'triggerUpdatePosLocationId',
      {
        entry: './src/lambda/states/triggerUpdatePosLocationId/index.ts',
        memorySize: 256,
        timeout: Duration.minutes(1.5),
        runtime: Runtime.NODEJS_16_X,
        stateMachineArn: updatePosLocationIdSteps.state.stateMachineArn,
        stepFunctionsExecutionPolicy:
          lambdaPolicies.stepFunctionExecutionPolicy,
        accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
        systemManagerLayer: lambdaLayers.systemManagerLayer,
        vpc,
        outboundSecurityGroups: [defaultSecurityGroup],
      }
    );

    const updateStoreLocationIdSteps = new UpdateStoreLocationIdSteps(
      scope,
      'UpdateStoreLocationIdSteps',
      {
        updatePosLocationId: posLambdas.updatePosLocationId,
        triggerGetSquareData: stateLambdas.triggerGetSquareData,
        getLocations: squareLambdas.getLocations,
        getStore: storeLambdas.getStore,
        createStoreAndSharedAudience:
          stateLambdas.createAudiencesForStoreState.state,
      }
    );

    const triggerUpdateStoreLocationId = new TriggerStepFunction(
      scope,
      'triggerUpdateStoreLocationId',
      {
        entry: './src/lambda/states/triggerUpdateStoreLocationId/index.ts',
        memorySize: 256,
        timeout: Duration.minutes(1.5),
        runtime: Runtime.NODEJS_16_X,
        stateMachineArn: updateStoreLocationIdSteps.state.stateMachineArn,
        stepFunctionsExecutionPolicy:
          lambdaPolicies.stepFunctionExecutionPolicy,
        accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
        systemManagerLayer: lambdaLayers.systemManagerLayer,
        vpc,
        outboundSecurityGroups: [defaultSecurityGroup],
      }
    );

    const addInstagramTokenSteps = new AddInstagramTokenSteps(
      scope,
      'AddInstagramTokenSteps',
      {
        connectToInstagram: socialLambdas.connectToInstagram,
        getGroup: groupLambdas.getGroup,
        createGroup: groupLambdas.createGroup,
        saveSocial: socialLambdas.saveSocial,
      }
    );

    const triggerAddFacebookToken = new TriggerStepFunction(
      scope,
      'triggerAddFacebookToken',
      {
        entry: './src/lambda/states/triggerAddFacebookToken/index.ts',
        memorySize: 256,
        timeout: Duration.minutes(1.5),
        runtime: Runtime.NODEJS_16_X,
        stateMachineArn: addFacebookTokenSteps.state.stateMachineArn,
        stepFunctionsExecutionPolicy:
          lambdaPolicies.stepFunctionExecutionPolicy,
        accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
        systemManagerLayer: lambdaLayers.systemManagerLayer,
        vpc,
        outboundSecurityGroups: [defaultSecurityGroup],
      }
    );

    const triggerAddInstagramToken = new TriggerStepFunction(
      scope,
      'triggerAddInstagramToken',
      {
        entry: './src/lambda/states/triggerAddInstagramToken/index.ts',
        memorySize: 256,
        timeout: Duration.minutes(1.5),
        runtime: Runtime.NODEJS_16_X,
        stateMachineArn: addInstagramTokenSteps.state.stateMachineArn,
        stepFunctionsExecutionPolicy:
          lambdaPolicies.stepFunctionExecutionPolicy,
        accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
        systemManagerLayer: lambdaLayers.systemManagerLayer,
        vpc,
        outboundSecurityGroups: [defaultSecurityGroup],
      }
    );

    const getSquareStoresLocationsSteps = new GetSquareStoresLocationsSteps(
      scope,
      'GetSquareStoresLocationsSteps',
      {
        getStore: storeLambdas.getStore,
        getLocations: squareLambdas.getLocations,
      }
    );

    const triggerGetSquareStoresLocations = new TriggerStepFunction(
      scope,
      'triggerGetSquareStoresLocations',
      {
        entry: './src/lambda/states/triggerGetSquareStoresLocations/index.ts',
        memorySize: 256,
        timeout: Duration.minutes(1),
        runtime: Runtime.NODEJS_16_X,
        stateMachineArn: getSquareStoresLocationsSteps.state.stateMachineArn,
        stepFunctionsExecutionPolicy:
          lambdaPolicies.stepFunctionExecutionPolicy,
        accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
        systemManagerLayer: lambdaLayers.systemManagerLayer,
        vpc,
        outboundSecurityGroups: [defaultSecurityGroup],
      }
    );

    const getStoreLocationSteps = new GetStoreLocationSteps(
      scope,
      'GetStoreLocationSteps',
      {
        getStore: storeLambdas.getStore,
        getSquareLocation: squareLambdas.getLocation,
      }
    );

    const triggerGetStoreLocation = new TriggerStepFunction(
      scope,
      'triggerGetStoreLocation',
      {
        entry: './src/lambda/states/triggerGetStoreLocation/index.ts',
        memorySize: 256,
        timeout: Duration.minutes(1),
        runtime: Runtime.NODEJS_16_X,
        stateMachineArn: getStoreLocationSteps.state.stateMachineArn,
        stepFunctionsExecutionPolicy:
          lambdaPolicies.stepFunctionExecutionPolicy,
        accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
        systemManagerLayer: lambdaLayers.systemManagerLayer,
        vpc,
        outboundSecurityGroups: [defaultSecurityGroup],
      }
    );

    graphqlApi.addLambdaAsResolver({
      lambda: triggerAddFacebookToken,
      name: 'addFacebookTokenDs',
      typeName: 'Mutation',
      fieldName: 'addFacebookToken',
    });

    graphqlApi.addLambdaAsResolver({
      lambda: triggerAddInstagramToken,
      name: 'addInstagramTokenDs',
      typeName: 'Mutation',
      fieldName: 'addInstagramToken',
    });

    graphqlApi.addLambdaAsResolver({
      lambda: stateLambdas.triggerGetSocialContent,
      name: 'getSocialContentDs',
      typeName: 'Query',
      fieldName: 'getSocialContent',
    });

    graphqlApi.addLambdaAsResolver({
      lambda: stateLambdas.triggerCreateCampaign,
      name: 'createCampaignDs',
      typeName: 'Mutation',
      fieldName: 'createCampaign',
    });

    // deprecated in v0.0.19
    graphqlApi.addLambdaAsResolver({
      lambda: csrpLambdas.createCsrpCode,
      name: 'createSquareCsrpCodeDs',
      typeName: 'Mutation',
      fieldName: 'createSquareCsrpCode',
    });

    graphqlApi.addLambdaAsResolver({
      lambda: csrpLambdas.createCsrpCode,
      name: 'createCsrpCodeDs',
      typeName: 'Mutation',
      fieldName: 'createCsrpCode',
    });

    // Deprecated with RUL-40 (v0.0.23)
    graphqlApi.addLambdaAsResolver({
      lambda: triggerUpdatePosLocationId,
      name: 'updatePosLocationIdDs',
      typeName: 'Mutation',
      fieldName: 'updatePosLocationId',
    });

    graphqlApi.addLambdaAsResolver({
      lambda: triggerUpdateStoreLocationId,
      name: 'updateStoreLocationIdDs',
      typeName: 'Mutation',
      fieldName: 'updateStoreLocationId',
    });

    graphqlApi.addLambdaAsResolver({
      lambda: triggerGetSquareStoresLocations,
      name: 'getSquareStoresLocationsDs',
      typeName: 'Query',
      fieldName: 'getSquareStoresLocations',
    });

    graphqlApi.addLambdaAsResolver({
      lambda: squareLambdas.getStores,
      name: 'getStoresDs',
      typeName: 'Query',
      fieldName: 'getStores',
    });

    graphqlApi.addLambdaAsResolver({
      lambda: stateLambdas.triggerManualAddStore,
      name: 'manualAddStoreDs',
      typeName: 'Mutation',
      fieldName: 'manualAddStore',
    });

    graphqlApi.addLambdaAsResolver({
      lambda: storeLambdas.deleteStore,
      name: 'deleteStoreDs',
      typeName: 'Mutation',
      fieldName: 'deleteStore',
    });

    graphqlApi.addLambdaAsResolver({
      lambda: stateLambdas.triggerSetupStripeIntent,
      name: 'setupStripeIntentDs',
      typeName: 'Mutation',
      fieldName: 'setupStripeIntent',
    });

    graphqlApi.addLambdaAsResolver({
      lambda: stripeLambdas.getBudgetOptions,
      name: 'getBudgetOptionsDs',
      typeName: 'Query',
      fieldName: 'getBudgetOptions',
    });

    graphqlApi.addLambdaAsResolver({
      lambda: stripeLambdas.getPaymentMethods,
      name: 'getPaymentMethodsDs',
      typeName: 'Query',
      fieldName: 'getPaymentMethods',
    });

    graphqlApi.addLambdaAsResolver({
      lambda: campaignLambdas.getCampaignsBy,
      name: 'getCampaignsDs',
      typeName: 'Query',
      fieldName: 'getCampaigns',
    });

    graphqlApi.addLambdaAsResolver({
      lambda: triggerGetStoreLocation,
      name: 'getStoreLocationDs',
      typeName: 'Query',
      fieldName: 'getStoreLocation',
    });

    graphqlApi.addLambdaAsResolver({
      lambda: stateLambdas.triggerPauseCampaign,
      name: 'pauseCampaignDs',
      typeName: 'Mutation',
      fieldName: 'pauseCampaign',
    });

    graphqlApi.addLambdaAsResolver({
      lambda: userLambdas.deleteUser,
      name: 'deleteUserDs',
      typeName: 'Mutation',
      fieldName: 'deleteUser',
    });

    graphqlApi.addLambdaAsResolver({
      lambda: stateLambdas.triggerGetSocialPages,
      name: 'getSocialPagesDs',
      typeName: 'Query',
      fieldName: 'getSocialPages',
    });

    graphqlApi.addLambdaAsResolver({
      lambda: stateLambdas.triggerSetSocialPage,
      name: 'setSocialPageDs',
      typeName: 'Mutation',
      fieldName: 'setSocialPage',
    });

    graphqlApi.addLambdaAsResolver({
      lambda: campaignLambdas.getCampaignCommitmentOptions,
      name: 'getCampaignCommitmentOptionsDs',
      typeName: 'Query',
      fieldName: 'getCampaignCommitmentOptions',
    });

    graphqlApi.addLambdaAsResolver({
      lambda: campaignLambdas.getCampaignContent,
      name: 'getCampaignContentDs',
      typeName: 'Query',
      fieldName: 'getCampaignContent',
    });

    graphqlApi.addLambdaAsResolver({
      lambda: stateLambdas.triggerEditCampaignContent,
      name: 'triggerEditCampaignContentDs',
      typeName: 'Mutation',
      fieldName: 'updateCampaignContent',
    });

    graphqlApi.addLambdaAsResolver({
      lambda: stateLambdas.triggerEditCampaignBudget,
      name: 'triggerEditCampaignBudgetDs',
      typeName: 'Mutation',
      fieldName: 'updateCampaignBudget',
    });

    graphqlApi.addLambdaAsResolver({
      lambda: statisticsLambdas.getGroupStatistics,
      name: 'triggerGetGroupStatisticsDs',
      typeName: 'Query',
      fieldName: 'getGroupStatistics',
    });

    graphqlApi.addLambdaAsResolver({
      lambda: posLambdas.getConfigurationFile,
      name: 'getPosConfigurationFileDs',
      typeName: 'Query',
      fieldName: 'getPosConfig',
    });

    graphqlApi.addLambdaAsResolver({
      lambda: posLambdas.getLegacyIntegration,
      name: 'getPosLegacyIntegrationDs',
      typeName: 'Query',
      fieldName: 'getPosLegacyIntegration',
    });

    graphqlApi.addLambdaAsResolver({
      lambda: legacyPosLambdas.connectLegacyPos,
      name: 'connectLegacyPosDs',
      typeName: 'Mutation',
      fieldName: 'connectLegacyPos',
    });

    graphqlApi.addLambdaAsResolver({
      lambda: groupLambdas.updateGroup,
      name: 'updateGroupDs',
      typeName: 'Mutation',
      fieldName: 'updateGroup',
    });

    graphqlApi.addLambdaAsResolver({
      lambda: groupLambdas.deleteGroup,
      name: 'deleteGroupDs',
      typeName: 'Mutation',
      fieldName: 'deleteGroup',
    });
  }
}
