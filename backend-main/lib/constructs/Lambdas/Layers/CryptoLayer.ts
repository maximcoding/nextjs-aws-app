import { Code, LayerVersion, Runtime } from 'aws-cdk-lib/aws-lambda';
import { Construct } from 'constructs';

export class CryptoLayer extends LayerVersion {
  constructor(scope: Construct, id: string) {
    super(scope, id, {
      compatibleRuntimes: [Runtime.NODEJS_16_X],
      code: Code.fromAsset('layersDist/cryptoUtils/'),
      description: 'Layer for crypto utils',
    });
  }
}
