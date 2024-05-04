import { Duration, NestedStack } from 'aws-cdk-lib';
import { ISecurityGroup, IVpc } from 'aws-cdk-lib/aws-ec2';
import { Policy } from 'aws-cdk-lib/aws-iam';
import { IFunction, ILayerVersion, Runtime } from 'aws-cdk-lib/aws-lambda';
import { Construct } from 'constructs';
import { FacebookFunction } from './Functions/FacebookFunction';
import { PrismaFunction } from './Functions/PrismaFunction';

interface AudienceLambdasProps {
  vpc: IVpc;
  systemManagerLayer: ILayerVersion;
  accessSystemManagerPolicy: Policy;
  prismaSecurityGroup: ISecurityGroup;
  defaultSecurityGroup: ISecurityGroup;
}

export default class AudienceLambdas extends NestedStack {
  public readonly findMissingSharedAudiences: IFunction;
  public readonly saveSharedAudience: IFunction;
  public readonly saveStoreAudience: IFunction;
  public readonly createFacebookAudience: IFunction;
  public readonly getStoreAudience: IFunction;
  public readonly getStoreAudiences: IFunction;
  public readonly getSharedAudience: IFunction;
  public readonly getSharedAudiences: IFunction;
  public readonly chooseUpdateDate: IFunction;
  public readonly updateSharedAudiences: IFunction;
  public readonly updateStoreAudiences: IFunction;
  public readonly addConsumersToSharedFBAudiences: IFunction;
  public readonly addConsumersToStoreFBAudiences: IFunction;

  constructor(scope: Construct, id: string, props: AudienceLambdasProps) {
    super(scope, id);
    const {
      vpc,
      systemManagerLayer,
      accessSystemManagerPolicy,
      prismaSecurityGroup,
      defaultSecurityGroup,
    } = props;

    this.findMissingSharedAudiences = new PrismaFunction(
      this,
      'findMissingSharedAudiences',
      {
        entry:
          './src/lambda/audience/common/findMissingSharedAudiences/index.ts',
        memorySize: 256,
        timeout: Duration.seconds(15),
        runtime: Runtime.NODEJS_16_X,
        vpc,
        systemManagerLayer,
        accessSystemManagerPolicy,
        outboundSecurityGroups: [prismaSecurityGroup],
      }
    );

    this.saveSharedAudience = new PrismaFunction(this, 'saveSharedAudience', {
      entry: './src/lambda/audience/common/saveSharedAudience/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      systemManagerLayer,
      accessSystemManagerPolicy,
      outboundSecurityGroups: [prismaSecurityGroup],
    });

    this.saveStoreAudience = new PrismaFunction(this, 'saveStoreAudience', {
      entry: './src/lambda/audience/common/saveStoreAudience/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      systemManagerLayer,
      accessSystemManagerPolicy,
      outboundSecurityGroups: [prismaSecurityGroup],
    });

    this.createFacebookAudience = new FacebookFunction(
      this,
      'createFacebookAudience',
      {
        entry: './src/lambda/audience/facebook/createAudience/index.ts',
        memorySize: 256,
        timeout: Duration.seconds(20),
        runtime: Runtime.NODEJS_16_X,
        vpc,
        outboundSecurityGroups: [defaultSecurityGroup],
      }
    );

    this.getStoreAudience = new PrismaFunction(this, 'getStoreAudience', {
      entry: './src/lambda/audience/common/getStoreAudience/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(20),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      systemManagerLayer,
      accessSystemManagerPolicy,
      outboundSecurityGroups: [prismaSecurityGroup],
    });

    this.getStoreAudiences = new PrismaFunction(this, 'getStoreAudiences', {
      entry: './src/lambda/audience/common/getStoreAudiences/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(20),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      systemManagerLayer,
      accessSystemManagerPolicy,
      outboundSecurityGroups: [prismaSecurityGroup],
    });

    this.getSharedAudience = new PrismaFunction(this, 'getSharedAudience', {
      entry: './src/lambda/audience/common/getSharedAudience/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(20),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      systemManagerLayer,
      accessSystemManagerPolicy,
      outboundSecurityGroups: [prismaSecurityGroup],
    });

    this.getSharedAudiences = new PrismaFunction(this, 'getSharedAudiences', {
      entry: './src/lambda/audience/common/getSharedAudiences/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(20),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      systemManagerLayer,
      accessSystemManagerPolicy,
      outboundSecurityGroups: [prismaSecurityGroup],
    });

    this.chooseUpdateDate = new PrismaFunction(this, 'chooseUpdateDate', {
      entry: './src/lambda/audience/common/chooseUpdateDate/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(20),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      systemManagerLayer,
      accessSystemManagerPolicy,
      outboundSecurityGroups: [prismaSecurityGroup],
    });

    this.updateSharedAudiences = new PrismaFunction(
      this,
      'updateSharedAudiences',
      {
        entry: './src/lambda/audience/common/updateSharedAudiences/index.ts',
        memorySize: 256,
        timeout: Duration.minutes(5),
        runtime: Runtime.NODEJS_16_X,
        vpc,
        systemManagerLayer,
        accessSystemManagerPolicy,
        outboundSecurityGroups: [prismaSecurityGroup],
      }
    );

    this.updateStoreAudiences = new PrismaFunction(
      this,
      'updateStoreAudiences',
      {
        entry: './src/lambda/audience/common/updateStoreAudiences/index.ts',
        memorySize: 256,
        timeout: Duration.seconds(20),
        runtime: Runtime.NODEJS_16_X,
        vpc,
        systemManagerLayer,
        accessSystemManagerPolicy,
        outboundSecurityGroups: [prismaSecurityGroup],
      }
    );

    this.addConsumersToSharedFBAudiences = new FacebookFunction(
      this,
      'addConsumersToSharedFBAudiences',
      {
        entry:
          './src/lambda/audience/facebook/addConsumersToSharedAudiences/index.ts',
        memorySize: 256,
        timeout: Duration.seconds(20),
        runtime: Runtime.NODEJS_16_X,
        vpc,
        outboundSecurityGroups: [defaultSecurityGroup],
      }
    );

    this.addConsumersToStoreFBAudiences = new FacebookFunction(
      this,
      'addConsumersToStoreFBAudiences',
      {
        entry:
          './src/lambda/audience/facebook/addConsumersToStoreAudiences/index.ts',
        memorySize: 256,
        timeout: Duration.seconds(20),
        runtime: Runtime.NODEJS_16_X,
        vpc,
        outboundSecurityGroups: [defaultSecurityGroup],
      }
    );
  }
}
