import { OutboundFunction, OutboundFunctionProps } from './OutboundFunction';
import { Construct } from 'constructs';
import { Policy } from 'aws-cdk-lib/aws-iam';
import { ILayerVersion } from 'aws-cdk-lib/aws-lambda';

export type SystemManagerFunctionProps = OutboundFunctionProps & {
  accessSystemManagerPolicy: Policy;
  systemManagerLayer: ILayerVersion;
};

export class SystemManagerFunction extends OutboundFunction {
  constructor(scope: Construct, id: string, props: SystemManagerFunctionProps) {
    super(scope, id, {
      ...props,
      layers: [...(props.layers || []), props.systemManagerLayer],
    });

    this.role?.attachInlinePolicy(props.accessSystemManagerPolicy);
  }
}
