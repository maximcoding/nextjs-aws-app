import { LayerVersion, ILayerVersion } from 'aws-cdk-lib/aws-lambda';
import { Construct } from 'constructs';
import { CloverLayer } from './CloverLayer';
import { Region } from '../../../../bin/env';
import { CryptoLayer } from './CryptoLayer';

/**
 * Those are a static ARN's of Parameters-and-Secrets-Lambda-Extension Layers per region.
 * Sadly there is no way to retrieve them dynamically
 *
 * src: // https://docs.aws.amazon.com/secretsmanager/latest/userguide/retrieving-secrets_lambda.html#retrieving-secrets_lambda_ARNs
 * feature request on github: https://github.com/aws/aws-cdk/issues/23187
 */
const SystemManagerLayersPerRegion: Record<Region, string> = {
  'us-east-1':
    'arn:aws:lambda:us-east-1:177933569100:layer:AWS-Parameters-and-Secrets-Lambda-Extension:2',
  'us-west-1':
    'arn:aws:lambda:us-west-1:997803712105:layer:AWS-Parameters-and-Secrets-Lambda-Extension:2',
  'us-west-2':
    'arn:aws:lambda:us-west-2:345057560386:layer:AWS-Parameters-and-Secrets-Lambda-Extension:2',
  'eu-central-1':
    'arn:aws:lambda:eu-central-1:187925254637:layer:AWS-Parameters-and-Secrets-Lambda-Extension:2',
};

interface LambdaLayersProps {
  region: Region;
}

export class LambdaLayers {
  public readonly cloverLayer: CloverLayer;
  public readonly systemManagerLayer: ILayerVersion;
  public readonly cryptoLayer: CryptoLayer;

  constructor(scope: Construct, props: LambdaLayersProps) {
    this.cloverLayer = new CloverLayer(scope, 'CloverLayer');
    this.cryptoLayer = new CryptoLayer(scope, 'CryptoLayer');

    const ssmLambdaExtensionLayerArn =
      SystemManagerLayersPerRegion[props.region];

    if (!ssmLambdaExtensionLayerArn) {
      throw new Error(
        `No ARN of Parameters-and-Secrets-Lambda-Extension Layer for this region: ${props.region}`
      );
    }
    this.systemManagerLayer = LayerVersion.fromLayerVersionArn(
      scope,
      'SystemManagerLayer',
      ssmLambdaExtensionLayerArn
    );
  }
}
