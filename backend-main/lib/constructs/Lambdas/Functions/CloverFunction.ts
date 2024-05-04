import { Policy } from 'aws-cdk-lib/aws-iam';
import { ILayerVersion } from 'aws-cdk-lib/aws-lambda';
import { Construct } from 'constructs';
import {
  SystemManagerFunctionProps,
  SystemManagerFunction,
} from './SystemManagerFunction';

type CloverFunctionProps = SystemManagerFunctionProps & {
  cloverLayer: ILayerVersion;
  systemManagerLayer: ILayerVersion;
  accessSystemManagerPolicy: Policy;
};

export class CloverFunction extends SystemManagerFunction {
  constructor(scope: Construct, id: string, props: CloverFunctionProps) {
    super(scope, id, {
      ...props,
      layers: [props.cloverLayer],
      bundling: {
        externalModules: ['/opt/nodejs/cloverClient'],
      },
      environment: {
        ...props.environment,
      },
    });
  }
}
