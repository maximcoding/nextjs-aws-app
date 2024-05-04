import { Construct } from 'constructs';
import { IFunction, ILayerVersion, Runtime } from 'aws-cdk-lib/aws-lambda';
import { ISecurityGroup, IVpc } from 'aws-cdk-lib/aws-ec2';
import { Policy } from 'aws-cdk-lib/aws-iam';
import { SystemManagerFunction } from './Functions/SystemManagerFunction';
import { Duration, NestedStack } from 'aws-cdk-lib';
import { LayeredFunction } from './Functions/LayeredFunction';

interface CommonLambdasProps {
  vpc: IVpc;
  accessSystemManagerPolicy: Policy;
  systemManagerLayer: ILayerVersion;
  cryptoLayer: ILayerVersion;
  defaultSecurityGroup: ISecurityGroup;
}

export default class CommonLambdas extends NestedStack {
  public readonly getAddressLatLng: IFunction;
  public readonly generateHash: IFunction;

  constructor(scope: Construct, id: string, props: CommonLambdasProps) {
    super(scope, id);

    const {
      vpc,
      accessSystemManagerPolicy,
      systemManagerLayer,
      cryptoLayer,
      defaultSecurityGroup,
    } = props;

    this.getAddressLatLng = new SystemManagerFunction(
      this,
      'getAddressLatLng',
      {
        entry: './src/lambda/common/getAddressLatLng/index.ts',
        memorySize: 256,
        timeout: Duration.seconds(20),
        runtime: Runtime.NODEJS_16_X,
        vpc,
        accessSystemManagerPolicy,
        systemManagerLayer,
        outboundSecurityGroups: [defaultSecurityGroup],
      }
    );

    this.generateHash = new LayeredFunction(this, 'generateHash', {
      entry: './src/lambda/common/generateHash/index.ts',
      memorySize: 256,
      timeout: Duration.seconds(20),
      runtime: Runtime.NODEJS_16_X,
      vpc,
      accessSystemManagerPolicy,
      systemManagerLayer,
      layers: [cryptoLayer],
      externalModules: ['/opt/nodejs/cryptoUtils'],
      outboundSecurityGroups: [defaultSecurityGroup],
    });
  }
}
