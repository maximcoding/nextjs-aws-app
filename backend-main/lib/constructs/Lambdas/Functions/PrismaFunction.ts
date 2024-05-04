import { Construct } from 'constructs';
import {
  SystemManagerFunction,
  SystemManagerFunctionProps,
} from './SystemManagerFunction';

interface PrismaFunctionProps extends SystemManagerFunctionProps {
  entry: string;
}

export class PrismaFunction extends SystemManagerFunction {
  constructor(scope: Construct, id: string, props: PrismaFunctionProps) {
    const { vpc } = props;
    super(scope, id, {
      ...props,
      environment: {
        ...props.environment,
        // move it to AWS AppConfig
        ENV: process.env.ENV === 'PROD_WEST_1' ? 'PROD' : 'DEV',
      },
      vpcSubnets: vpc.selectSubnets({
        subnets: vpc.privateSubnets,
      }),
      // needed to connect to db
      allowAllOutbound: true,
      bundling: {
        commandHooks: {
          beforeInstall: () => [],
          beforeBundling: () => [],
          afterBundling: (i, o) => [
            // Copy prisma schema and engine to Lambda code asset
            // the directory must be located at the same directory as your Lambda code
            `cp -r ${i}/src/utils/prisma/schema.prisma ${o}`,
            `cp ${i}/node_modules/prisma/libquery_engine-rhel-openssl-1.0.x.so.node ${o}`,
          ],
        },
      },
    });
  }
}
