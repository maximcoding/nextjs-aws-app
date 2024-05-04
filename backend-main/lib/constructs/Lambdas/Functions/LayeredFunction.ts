import {
  SystemManagerFunction,
  SystemManagerFunctionProps,
} from './SystemManagerFunction';
import { ILayerVersion } from 'aws-cdk-lib/aws-lambda';
import { Construct } from 'constructs';

type LayeredFunctionProps = SystemManagerFunctionProps & {
  layers: ILayerVersion[];
  // packages that shouldn't be bundled with lambda code, as they are already available (e.g. layers)
  externalModules?: string[];
};

export class LayeredFunction extends SystemManagerFunction {
  constructor(scope: Construct, id: string, props: LayeredFunctionProps) {
    super(scope, id, {
      ...props,
      layers: props.layers,
      bundling: {
        externalModules: props.externalModules,
      },
    });
  }
}
