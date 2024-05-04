import { Duration } from 'aws-cdk-lib';
import { RestApi, LambdaIntegration } from 'aws-cdk-lib/aws-apigateway';
import { Runtime } from 'aws-cdk-lib/aws-lambda';
import { ISecurityGroup, IVpc } from 'aws-cdk-lib/aws-ec2';
import { Construct } from 'constructs';
import { TriggerStepFunction } from '../Lambdas/Functions/TriggerStepFunction';
import CsrpLambdas from '../Lambdas/Csrp';
import SquareLambdas from '../Lambdas/Square';
import AddSquareTokenSteps from '../States/AddSquareToken';
import OrderLambdas from '../Lambdas/Order';
import ConsumerLambda from '../Lambdas/Consumer';
import HandleSquareNotificationSteps from '../States/HandleSquareNotification/HandleSquareNotification';
import LambdaPolicies from '../Lambdas/LambdaPolicies';
import StoreLambdas from '../Lambdas/Store';
import CampaignLambdas from '../Lambdas/Campaign';
import HandleSquareCreatedNotificationSteps from '../States/HandleSquareNotification/HandleSquareCreatedNotification';
import HandleSquareUpdatedNotificationSteps from '../States/HandleSquareNotification/HandleSquareUpdatedNotification';
import CreateConsumerSteps from '../States/HandleSquareNotification/CreateConsumer';
import AddCloverTokenSteps from '../States/AddCloverToken';
import CloverLambdas from '../Lambdas/Clover';
import HandleCloverNotificationSteps from '../States/HandleCloverNotification/HandleCloverNotification';
import { LambdaLayers } from '../Lambdas/Layers';
import CreateCloverConsumerSteps from '../States/HandleCloverNotification/CreateCloverConsumer';
import HandleCloverCreatedNotificationSteps from '../States/HandleCloverNotification/HandleCloverCreatedNotification';
import HandleCloverUpdatedNotificationSteps from '../States/HandleCloverNotification/HandleCloverUpdatedNotification';
import StatesStack from '../../stacks/App/States';
import SocialLambdas from '../Lambdas/Social';
import LegacyPosLambdas from '../Lambdas/LegacyPos';
import CreateLegacyStoreSteps from '../States/CreateLegacyStore';

interface RestEndpointsProps {
  restApi: RestApi;
  squareLambdas: SquareLambdas;
  csrpLambdas: CsrpLambdas;
  stateLambdas: StatesStack;
  orderLambdas: OrderLambdas;
  consumerLambdas: ConsumerLambda;
  storeLambdas: StoreLambdas;
  campaignLambdas: CampaignLambdas;
  cloverLambdas: CloverLambdas;
  legacyPosLambdas: LegacyPosLambdas;
  lambdaPolicies: LambdaPolicies;
  lambdaLayers: LambdaLayers;
  socialLambdas: SocialLambdas;
  vpc: IVpc;
  defaultSecurityGroup: ISecurityGroup;
}

export default class RestEndpoints extends Construct {
  constructor(scope: Construct, id: string, params: RestEndpointsProps) {
    super(scope, id);

    const {
      squareLambdas,
      csrpLambdas,
      stateLambdas,
      orderLambdas,
      consumerLambdas,
      storeLambdas,
      cloverLambdas,
      legacyPosLambdas,
      restApi,
      lambdaPolicies,
      lambdaLayers,
      socialLambdas,
      vpc,
      defaultSecurityGroup,
    } = params;

    const addSquareTokenSteps = new AddSquareTokenSteps(
      scope,
      'AddSquareTokenSteps',
      {
        validateCsrpCode: csrpLambdas.validateCsrpCode,
        getSquareToken: squareLambdas.getSquareToken,
        getMerchantData: squareLambdas.getSquareMerchant,
        getStore: storeLambdas.getStore,
        createStore: storeLambdas.createStore,
        savePos: squareLambdas.savePos,
        getLocations: squareLambdas.getLocations,
        triggerGetSquareData: stateLambdas.triggerGetSquareData,
        createStoreAndSharedAudience:
          stateLambdas.createAudiencesForStoreState.state,
      }
    );

    const triggerAddSquareTokenFn = new TriggerStepFunction(
      scope,
      'TriggerAddSquareToken',
      {
        entry: './src/lambda/states/triggerAddSquareToken/index.ts',
        memorySize: 256,
        timeout: Duration.minutes(1),
        runtime: Runtime.NODEJS_16_X,
        stateMachineArn: addSquareTokenSteps.state.stateMachineArn,
        stepFunctionsExecutionPolicy:
          lambdaPolicies.stepFunctionExecutionPolicy,
        accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
        systemManagerLayer: lambdaLayers.systemManagerLayer,
        vpc,
        outboundSecurityGroups: [defaultSecurityGroup],
      }
    );

    const createConsumerSteps = new CreateConsumerSteps(
      scope,
      'CreateConsumerSteps',
      {
        getSquareCustomer: squareLambdas.getCustomer,
        createConsumer: consumerLambdas.createConsumer,
        saveConsumerPosData: consumerLambdas.saveConsumerPosData,
      }
    );

    const handleSquareCreatedNotificationSteps =
      new HandleSquareCreatedNotificationSteps(
        scope,
        'HandleSquareCreatedNotificationSteps',
        {
          createConsumerState: createConsumerSteps.state,
          saveOrder: orderLambdas.createOrder,
          saveOrderPosData: orderLambdas.saveOrderPosData,
        }
      );

    const handleSquareUpdatedNotificationSteps =
      new HandleSquareUpdatedNotificationSteps(
        scope,
        'HandleSquareUpdatedNotificationSteps',
        {
          createConsumerState: createConsumerSteps.state,
          updateOrder: orderLambdas.updateOrder,
        }
      );

    const handleSquareNotificationSteps = new HandleSquareNotificationSteps(
      scope,
      'HandleSquareNotificationSteps',
      {
        getStoreByLocation: storeLambdas.getStoreByLocation,
        getSquareOrder: squareLambdas.getOrder,
        getOrderBy: orderLambdas.getOrderBy,
        handleCreatedNotificationState:
          handleSquareCreatedNotificationSteps.state,
        handleUpdatedNotificationState:
          handleSquareUpdatedNotificationSteps.state,
      }
    );

    const triggerHandleSquareNotification = new TriggerStepFunction(
      scope,
      'TriggerHandleSquareNotification',
      {
        entry: './src/lambda/states/triggerHandleSquareNotification/index.ts',
        memorySize: 256,
        timeout: Duration.minutes(1),
        runtime: Runtime.NODEJS_16_X,
        stateMachineArn: handleSquareNotificationSteps.state.stateMachineArn,
        stepFunctionsExecutionPolicy:
          lambdaPolicies.stepFunctionExecutionPolicy,
        accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
        systemManagerLayer: lambdaLayers.systemManagerLayer,
        vpc,
        outboundSecurityGroups: [defaultSecurityGroup],
      }
    );

    const addCloverTokenSteps = new AddCloverTokenSteps(
      scope,
      'AddCloverTokenSteps',
      {
        validateCsrpCode: csrpLambdas.validateCsrpCode,
        getCloverToken: cloverLambdas.getToken,
        getMerchant: cloverLambdas.getMerchant,
        getStore: storeLambdas.getStore,
        createStore: storeLambdas.createStore,
        savePos: cloverLambdas.savePos,
        createStoreAndSharedAudienceState:
          stateLambdas.createAudiencesForStoreState.state,
        getCloverDataState: stateLambdas.getCloverDataState.state,
      }
    );

    const triggerAddCloverToken = new TriggerStepFunction(
      scope,
      'TriggerAddCloverToken',
      {
        entry: './src/lambda/states/triggerAddCloverToken/index.ts',
        memorySize: 256,
        timeout: Duration.minutes(1),
        runtime: Runtime.NODEJS_16_X,
        stateMachineArn: addCloverTokenSteps.state.stateMachineArn,
        stepFunctionsExecutionPolicy:
          lambdaPolicies.stepFunctionExecutionPolicy,
        accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
        systemManagerLayer: lambdaLayers.systemManagerLayer,
        vpc,
        outboundSecurityGroups: [defaultSecurityGroup],
      }
    );

    const createCloverConsumerSteps = new CreateCloverConsumerSteps(
      scope,
      'CreateCloverConsumerSteps',
      {
        getCloverCustomer: cloverLambdas.getCustomer,
        createConsumer: consumerLambdas.createConsumer,
        saveConsumerPosData: consumerLambdas.saveConsumerPosData,
      }
    );

    const handleCloverCreatedNotificationSteps =
      new HandleCloverCreatedNotificationSteps(
        scope,
        'HandleCloverCreatedNotificationSteps',
        {
          createCloverConsumerState: createCloverConsumerSteps.state,
          saveOrder: orderLambdas.createOrder,
          saveOrderPosData: orderLambdas.saveOrderPosData,
        }
      );

    const handleCloverUpdatedNotificationSteps =
      new HandleCloverUpdatedNotificationSteps(
        scope,
        'HandleCloverUpdatedNotificationSteps',
        {
          createCloverConsumerState: createCloverConsumerSteps.state,
          updateOrder: orderLambdas.updateOrder,
        }
      );

    const handleCloverNotificationSteps = new HandleCloverNotificationSteps(
      scope,
      'HandleCloverNotificationSteps',
      {
        getStoreBy: storeLambdas.getStoreBy,
        getCloverOrder: cloverLambdas.getOrder,
        getOrderBy: orderLambdas.getOrderBy,
        handleCreatedNotificationState:
          handleCloverCreatedNotificationSteps.state,
        handleUpdatedNotificationState:
          handleCloverUpdatedNotificationSteps.state,
      }
    );

    const triggerHandleCloverNotification = new TriggerStepFunction(
      scope,
      'TriggerHandleCloverNotification',
      {
        entry: './src/lambda/states/triggerHandleCloverNotification/index.ts',
        memorySize: 256,
        timeout: Duration.minutes(1),
        runtime: Runtime.NODEJS_16_X,
        stateMachineArn: handleCloverNotificationSteps.state.stateMachineArn,
        stepFunctionsExecutionPolicy:
          lambdaPolicies.stepFunctionExecutionPolicy,
        accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
        systemManagerLayer: lambdaLayers.systemManagerLayer,
        vpc,
        outboundSecurityGroups: [defaultSecurityGroup],
      }
    );

    const createLegacyStoreSteps = new CreateLegacyStoreSteps(
      scope,
      'CreateLegacyStoreSteps',
      {
        createLegacyStore: legacyPosLambdas.createStore,
        createStoreAndSharedAudience:
          stateLambdas.createAudiencesForStoreState.state,
      }
    );

    const triggerCreateLegacyStore = new TriggerStepFunction(
      scope,
      'triggerCreateLegacyStore',
      {
        entry: './src/lambda/states/triggerCreateLegacyStore/index.ts',
        memorySize: 256,
        timeout: Duration.minutes(1),
        runtime: Runtime.NODEJS_16_X,
        stateMachineArn: createLegacyStoreSteps.state.stateMachineArn,
        stepFunctionsExecutionPolicy:
          lambdaPolicies.stepFunctionExecutionPolicy,
        accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
        systemManagerLayer: lambdaLayers.systemManagerLayer,
        vpc,
        outboundSecurityGroups: [defaultSecurityGroup],
      }
    );

    // Square endpoints
    const squareEndpoint = restApi.root.addResource('square');

    squareEndpoint
      .addResource('mobile')
      .addResource('auth')
      .addMethod('GET', new LambdaIntegration(triggerAddSquareTokenFn));

    squareEndpoint
      .addResource('notification')
      .addMethod(
        'POST',
        new LambdaIntegration(triggerHandleSquareNotification)
      );

    // Clover endpoints
    const cloverEndpoint = restApi.root.addResource('clover');

    cloverEndpoint
      .addResource('mobile')
      .addResource('auth')
      .addMethod('GET', new LambdaIntegration(triggerAddCloverToken));

    cloverEndpoint
      .addResource('notification')
      .addMethod(
        'POST',
        new LambdaIntegration(triggerHandleCloverNotification)
      );

    // Stripe endpoints
    const stripeEndpoint = restApi.root.addResource('stripe');

    stripeEndpoint
      .addResource('notification')
      .addMethod(
        'POST',
        new LambdaIntegration(stateLambdas.triggerHandleStripeNotification)
      );

    // Facebook endpoints

    const facebookEndpoint = restApi.root.addResource('facebook');

    const pagesNotificationEndpoint = facebookEndpoint
      .addResource('notification')
      .addResource('pages');

    pagesNotificationEndpoint.addMethod(
      'GET',
      new LambdaIntegration(socialLambdas.verifyFacebookWebhook)
    );

    pagesNotificationEndpoint.addMethod(
      'POST',
      new LambdaIntegration(stateLambdas.triggerHandleFacebookPagesNotification)
    );

    // Legacy POS endpoints
    const ordersEndpoint = restApi.root.addResource('orders');

    ordersEndpoint.addMethod(
      'POST',
      new LambdaIntegration(legacyPosLambdas.createOrder)
    );

    const storesEndpoint = restApi.root.addResource('stores');

    storesEndpoint.addMethod(
      'PUT',
      new LambdaIntegration(legacyPosLambdas.updateStoreDetails)
    );
    storesEndpoint.addMethod(
      'GET',
      new LambdaIntegration(legacyPosLambdas.getStoreDetails)
    );

    const customersEndpoint = restApi.root.addResource('customers');

    customersEndpoint.addMethod(
      'GET',
      new LambdaIntegration(legacyPosLambdas.getUploadCustomersUrl)
    );

    const authEndpoint = restApi.root.addResource('auth');

    authEndpoint
      .addResource('token')
      .addMethod(
        'POST',
        new LambdaIntegration(legacyPosLambdas.refreshStoreToken)
      );

    const integrationEndpoint = authEndpoint.addResource('integration');

    integrationEndpoint.addMethod(
      'POST',
      new LambdaIntegration(legacyPosLambdas.generateIntegrationToken)
    );
    integrationEndpoint.addMethod(
      'GET',
      new LambdaIntegration(legacyPosLambdas.getIntegrationTokenStatus)
    );
    integrationEndpoint
      .addResource('token')
      .addMethod('GET', new LambdaIntegration(triggerCreateLegacyStore));
  }
}
