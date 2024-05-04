import { IVpc, SubnetSelection } from 'aws-cdk-lib/aws-ec2';
import { ICommandHooks } from 'aws-cdk-lib/aws-lambda-nodejs';

type GetPrismaFunctionConfigParams = {
  vpc: IVpc;
};

type PrismaFunctionConfig = {
  environment: Record<string, string>;
  vpcSubnets: SubnetSelection;
  allowAllOutbound: boolean;
  bundling: {
    commandHooks: ICommandHooks;
  };
};

export const getPrismaFunctionConfig = ({
  vpc,
}: GetPrismaFunctionConfigParams): PrismaFunctionConfig => ({
  environment: {
    // move it to AWS AppConfig
    ENV: process.env.ENV === 'PROD_WEST_1' ? 'PROD' : 'DEV',
  },
  vpcSubnets: vpc.selectSubnets({
    subnets: vpc.privateSubnets,
  }),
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
