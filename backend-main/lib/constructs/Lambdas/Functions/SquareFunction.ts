import { Construct } from 'constructs';
import {
  SystemManagerFunction,
  SystemManagerFunctionProps,
} from './SystemManagerFunction';

interface SquareFunctionProps extends SystemManagerFunctionProps {
  restApiUrl: string;
}

export class SquareFunction extends SystemManagerFunction {
  constructor(scope: Construct, id: string, props: SquareFunctionProps) {
    const { vpc, restApiUrl } = props;

    super(scope, id, {
      ...props,
      vpcSubnets: vpc.selectSubnets({
        subnets: vpc.privateSubnets,
      }),
    });

    this.addEnvironment(
      'RULRR_SQUARE_NOTIFICATION_ENDPOINT',
      `${restApiUrl}/square/notification`
    );
  }
}
