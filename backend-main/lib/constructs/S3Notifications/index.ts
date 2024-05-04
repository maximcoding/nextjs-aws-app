import { Construct } from 'constructs';
import { Runtime } from 'aws-cdk-lib/aws-lambda';
import { Duration } from 'aws-cdk-lib';
import { EventType } from 'aws-cdk-lib/aws-s3';
import { LambdaDestination } from 'aws-cdk-lib/aws-s3-notifications';
import { ISecurityGroup, IVpc } from 'aws-cdk-lib/aws-ec2';
import { S3BucketsProvider } from '../MultistackProviders/S3BucketsProvider';
import ProcessLegacyPosCustomers from '../States/ProcessLegacyPosCustomers';
import ECS from '../ECS';
import { TriggerStepFunction } from '../Lambdas/Functions/TriggerStepFunction';
import LambdaPolicies from '../Lambdas/LambdaPolicies';
import { LambdaLayers } from '../Lambdas/Layers';

type S3NotificationsProps = {
  s3BucketsProvider: S3BucketsProvider;
  ecsTasks: ECS;
  lambdaPolicies: LambdaPolicies;
  defaultSecurityGroup: ISecurityGroup;
  lambdaLayers: LambdaLayers;
  vpc: IVpc;
};

export default class S3Notifications extends Construct {
  constructor(scope: Construct, id: string, props: S3NotificationsProps) {
    super(scope, id);

    const {
      s3BucketsProvider,
      ecsTasks,
      lambdaPolicies,
      defaultSecurityGroup,
      lambdaLayers,
      vpc,
    } = props;

    const processLegacyPosCustomersState = new ProcessLegacyPosCustomers(
      this,
      'ProcessLegacyPosCustomersSteps',
      {
        processLegacyPosCustomersTaskFactory:
          ecsTasks.processLegacyPosCustomersTaskFactory,
      }
    );

    const triggerProcessLegacyPosCustomers = new TriggerStepFunction(
      this,
      'triggerProcessLegacyPosCustomers',
      {
        entry: './src/lambda/states/triggerProcessLegacyPosCustomers/index.ts',
        memorySize: 256,
        runtime: Runtime.NODEJS_16_X,
        timeout: Duration.minutes(2),
        stateMachineArn: processLegacyPosCustomersState.state.stateMachineArn,
        stepFunctionsExecutionPolicy:
          lambdaPolicies.stepFunctionExecutionPolicy,
        accessSystemManagerPolicy: lambdaPolicies.accessSystemManagerPolicy,
        systemManagerLayer: lambdaLayers.systemManagerLayer,
        vpc,
        outboundSecurityGroups: [defaultSecurityGroup],
      }
    );

    s3BucketsProvider.legacyPosBucket.addEventNotification(
      EventType.OBJECT_CREATED,
      new LambdaDestination(triggerProcessLegacyPosCustomers),
      { suffix: '.json' }
    );
  }
}
