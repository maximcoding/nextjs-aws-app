import { Duration, NestedStack } from 'aws-cdk-lib';
import { ISecurityGroup, IVpc } from 'aws-cdk-lib/aws-ec2';
import { IFunction, Runtime } from 'aws-cdk-lib/aws-lambda';
import { Construct } from 'constructs';
import { StripeFunction } from './Functions/StripeFunction';
import { Secret } from 'aws-cdk-lib/aws-secretsmanager';
import LambdaPolicies from './LambdaPolicies';
import { LambdaLayers } from './Layers';

interface StripeLambdasProps {
  vpc: IVpc;
  policies: LambdaPolicies;
  lambdaLayers: LambdaLayers;
  defaultSecurityGroup: ISecurityGroup;
}

export default class StripeLambdas extends NestedStack {
  public readonly getBudgetOption: IFunction;
  public readonly getBudgetOptions: IFunction;
  public readonly createCustomer: IFunction;
  public readonly createSetupIntent: IFunction;
  public readonly getPaymentMethods: IFunction;
  public readonly createSubscription: IFunction;
  public readonly getPaymentStatus: IFunction;
  public readonly cancelSubscription: IFunction;
  public readonly updateSubscription: IFunction;

  constructor(scope: Construct, id: string, props: StripeLambdasProps) {
    super(scope, id);
    const { vpc, lambdaLayers, policies, defaultSecurityGroup } = props;

    const stripeAccess = Secret.fromSecretNameV2(
      this,
      'StripeAccessKey',
      'stripeAccess'
    );
    const stripeAccessToken = stripeAccess
      .secretValueFromJson('accessToken')
      .unsafeUnwrap()
      .toString();
    const stripeCampaignProductId = stripeAccess
      .secretValueFromJson('campaignProductId')
      .unsafeUnwrap()
      .toString();

    this.getBudgetOptions = new StripeFunction(this, 'getBudgetOptions', {
      entry: './src/lambda/stripe/getBudgetOptions/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      stripeAccessToken,
      stripeCampaignProductId,
      vpc,
      systemManagerLayer: lambdaLayers.systemManagerLayer,
      accessSystemManagerPolicy: policies.accessSystemManagerPolicy,
      outboundSecurityGroups: [defaultSecurityGroup],
    });

    this.createCustomer = new StripeFunction(this, 'createCustomer', {
      entry: './src/lambda/stripe/createCustomer/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      stripeAccessToken,
      stripeCampaignProductId,
      vpc,
      systemManagerLayer: lambdaLayers.systemManagerLayer,
      accessSystemManagerPolicy: policies.accessSystemManagerPolicy,
      outboundSecurityGroups: [defaultSecurityGroup],
    });

    this.createSetupIntent = new StripeFunction(this, 'createSetupIntent', {
      entry: './src/lambda/stripe/createSetupIntent/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      stripeAccessToken,
      stripeCampaignProductId,
      vpc,
      systemManagerLayer: lambdaLayers.systemManagerLayer,
      accessSystemManagerPolicy: policies.accessSystemManagerPolicy,
      outboundSecurityGroups: [defaultSecurityGroup],
    });

    this.getPaymentMethods = new StripeFunction(this, 'getPaymentMethods', {
      entry: './src/lambda/stripe/getPaymentMethods/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      stripeAccessToken,
      stripeCampaignProductId,
      vpc,
      systemManagerLayer: lambdaLayers.systemManagerLayer,
      accessSystemManagerPolicy: policies.accessSystemManagerPolicy,
      outboundSecurityGroups: [defaultSecurityGroup],
    });

    this.createSubscription = new StripeFunction(this, 'createSubscription', {
      entry: './src/lambda/stripe/createSubscription/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      stripeAccessToken,
      stripeCampaignProductId,
      vpc,
      systemManagerLayer: lambdaLayers.systemManagerLayer,
      accessSystemManagerPolicy: policies.accessSystemManagerPolicy,
      outboundSecurityGroups: [defaultSecurityGroup],
    });

    this.getBudgetOption = new StripeFunction(this, 'getBudgetOption', {
      entry: './src/lambda/stripe/getBudgetOption/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      stripeAccessToken,
      stripeCampaignProductId,
      vpc,
      systemManagerLayer: lambdaLayers.systemManagerLayer,
      accessSystemManagerPolicy: policies.accessSystemManagerPolicy,
      outboundSecurityGroups: [defaultSecurityGroup],
    });

    this.getPaymentStatus = new StripeFunction(this, 'getPaymentStatus', {
      entry: './src/lambda/stripe/getPaymentStatus/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      stripeAccessToken,
      stripeCampaignProductId,
      vpc,
      systemManagerLayer: lambdaLayers.systemManagerLayer,
      accessSystemManagerPolicy: policies.accessSystemManagerPolicy,
      outboundSecurityGroups: [defaultSecurityGroup],
    });

    this.cancelSubscription = new StripeFunction(this, 'cancelSubscription', {
      entry: './src/lambda/stripe/cancelSubscription/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      stripeAccessToken,
      stripeCampaignProductId,
      vpc,
      systemManagerLayer: lambdaLayers.systemManagerLayer,
      accessSystemManagerPolicy: policies.accessSystemManagerPolicy,
      outboundSecurityGroups: [defaultSecurityGroup],
    });

    this.updateSubscription = new StripeFunction(this, 'updateSubscription', {
      entry: './src/lambda/stripe/updateSubscription/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      stripeAccessToken,
      stripeCampaignProductId,
      vpc,
      systemManagerLayer: lambdaLayers.systemManagerLayer,
      accessSystemManagerPolicy: policies.accessSystemManagerPolicy,
      outboundSecurityGroups: [defaultSecurityGroup],
    });
  }
}
