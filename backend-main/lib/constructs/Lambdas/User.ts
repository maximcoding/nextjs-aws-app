import { Duration, NestedStack } from 'aws-cdk-lib';
import { ISecurityGroup, IVpc } from 'aws-cdk-lib/aws-ec2';
import { IFunction, ILayerVersion, Runtime } from 'aws-cdk-lib/aws-lambda';
import { Construct } from 'constructs';
import { PrismaFunction } from './Functions/PrismaFunction';
import { CognitoFunction } from './Functions/CognitoFunction';
import LambdaPolicies from './LambdaPolicies';

interface UserLambdasProps {
  vpc: IVpc;
  prismaSecurityGroup: ISecurityGroup;
  lambdaPolicies: LambdaPolicies;
  systemManagerLayer: ILayerVersion;
}

export default class UserLambdas extends NestedStack {
  public readonly assignUser: IFunction;
  public readonly createUser: IFunction;
  public readonly getUser: IFunction;
  public readonly updateUser: IFunction;
  public readonly deleteUser: IFunction;

  constructor(scope: Construct, id: string, props: UserLambdasProps) {
    super(scope, id);
    const { vpc, prismaSecurityGroup, systemManagerLayer, lambdaPolicies } =
      props;

    this.createUser = new PrismaFunction(this, 'createUser', {
      entry: './src/lambda/user/createUser/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      outboundSecurityGroups: [prismaSecurityGroup],
      systemManagerLayer,
      accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
    });

    this.assignUser = new CognitoFunction(this, 'assignUser', {
      entry: './src/lambda/user/assignUser/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(5),
      runtime: Runtime.NODEJS_16_X,
      cognitoManagementPolicy: lambdaPolicies.cognitoManagementPolicy,
      vpc,
    });

    this.updateUser = new PrismaFunction(this, 'updateUser', {
      entry: './src/lambda/user/updateUser/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      outboundSecurityGroups: [prismaSecurityGroup],
      systemManagerLayer,
      accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
    });

    this.getUser = new PrismaFunction(this, 'getUser', {
      entry: './src/lambda/user/getUser/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      outboundSecurityGroups: [prismaSecurityGroup],
      systemManagerLayer,
      accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
    });

    this.deleteUser = new PrismaFunction(this, 'deleteUser', {
      entry: './src/lambda/user/deleteUser/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(15),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      outboundSecurityGroups: [prismaSecurityGroup],
      systemManagerLayer,
      accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
    });
  }
}
