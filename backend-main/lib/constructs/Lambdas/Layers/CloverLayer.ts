import { LayerVersion, Runtime, Code } from 'aws-cdk-lib/aws-lambda';
import { Construct } from 'constructs';

export class CloverLayer extends LayerVersion {
  constructor(scope: Construct, id: string) {
    super(scope, id, {
      compatibleRuntimes: [Runtime.NODEJS_16_X],
      code: Code.fromAsset('layersDist/cloverClient/'),
      description: 'Layer for Clover API client',
    });
  }
}
