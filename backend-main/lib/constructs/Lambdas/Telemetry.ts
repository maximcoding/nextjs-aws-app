import { Duration, NestedStack } from 'aws-cdk-lib';
import { ISecurityGroup, IVpc } from 'aws-cdk-lib/aws-ec2';
import { Policy } from 'aws-cdk-lib/aws-iam';
import { IFunction, ILayerVersion, Runtime } from 'aws-cdk-lib/aws-lambda';
import { Construct } from 'constructs';
import { SystemManagerFunction } from './Functions/SystemManagerFunction';
import { PrismaFunction } from './Functions/PrismaFunction';

interface TelemetryLambdasProps {
  vpc: IVpc;
  prismaSecurityGroup: ISecurityGroup;
  systemManagerLayer: ILayerVersion;
  accessSystemManagerPolicy: Policy;
}

export default class TelemetryLambdas extends NestedStack {
  public readonly createUser: IFunction;
  public readonly pageSelected: IFunction;
  public readonly contentSelected: IFunction;
  public readonly campaignCreated: IFunction;
  public readonly subscriptionCreated: IFunction;
  public readonly manualConnect: IFunction;

  constructor(scope: Construct, id: string, props: TelemetryLambdasProps) {
    super(scope, id);
    const {
      vpc,
      prismaSecurityGroup,
      systemManagerLayer,
      accessSystemManagerPolicy,
    } = props;

    this.createUser = new SystemManagerFunction(this, 'createUserTelemetry', {
      entry: './src/lambda/telemetry/createUser/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      outboundSecurityGroups: [prismaSecurityGroup],
      systemManagerLayer,
      accessSystemManagerPolicy,
    });

    this.pageSelected = new PrismaFunction(this, 'pageSelectedTelemetry', {
      entry: './src/lambda/telemetry/pageSelected/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      outboundSecurityGroups: [prismaSecurityGroup],
      systemManagerLayer,
      accessSystemManagerPolicy,
    });

    this.contentSelected = new PrismaFunction(
      this,
      'contentSelectedTelemetry',
      {
        entry: './src/lambda/telemetry/contentSelected/index.ts',
        memorySize: 256,
        timeout: Duration.seconds(15),
        runtime: Runtime.NODEJS_16_X,
        vpc,
        outboundSecurityGroups: [prismaSecurityGroup],
        systemManagerLayer,
        accessSystemManagerPolicy,
      }
    );

    this.campaignCreated = new SystemManagerFunction(
      this,
      'campaignCreatedTelemetry',
      {
        entry: './src/lambda/telemetry/campaignCreated/index.ts',
        memorySize: 256,
        timeout: Duration.seconds(15),
        runtime: Runtime.NODEJS_16_X,
        vpc,
        outboundSecurityGroups: [prismaSecurityGroup],
        systemManagerLayer,
        accessSystemManagerPolicy,
      }
    );

    this.subscriptionCreated = new PrismaFunction(
      this,
      'subscriptionCreatedTelemetry',
      {
        entry: './src/lambda/telemetry/subscriptionCreated/index.ts',
        memorySize: 256,
        timeout: Duration.seconds(15),
        runtime: Runtime.NODEJS_16_X,
        vpc,
        outboundSecurityGroups: [prismaSecurityGroup],
        systemManagerLayer,
        accessSystemManagerPolicy,
      }
    );

    this.manualConnect = new PrismaFunction(this, 'manualConnectTelemetry', {
      entry: './src/lambda/telemetry/manualConnect/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      outboundSecurityGroups: [prismaSecurityGroup],
      systemManagerLayer,
      accessSystemManagerPolicy,
    });
  }
}
