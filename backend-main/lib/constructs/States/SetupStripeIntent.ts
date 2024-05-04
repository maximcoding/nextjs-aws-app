import {
  StateMachine,
  StateMachineType,
  Succeed,
  LogLevel,
  Choice,
  Condition,
  Pass,
} from 'aws-cdk-lib/aws-stepfunctions';
import { Construct } from 'constructs';
import { IFunction } from 'aws-cdk-lib/aws-lambda';
import { LambdaInvoke } from 'aws-cdk-lib/aws-stepfunctions-tasks';
import { Duration } from 'aws-cdk-lib';
import StepFunctionsLogGroup from '../CloudWatch/StepFunctionsLogs';

interface SetupStripeIntentProps {
  getUser: IFunction;
  createStripeCustomer: IFunction;
  updateUser: IFunction;
  createSetupIntent: IFunction;
}

class SetupStripeIntent extends Construct {
  public readonly state: StateMachine;

  constructor(scope: Construct, id: string, props: SetupStripeIntentProps) {
    super(scope, id);

    const getUser = new LambdaInvoke(this, 'GetUser', {
      lambdaFunction: props.getUser,
      resultPath: '$.user',
    });

    const createStripeCustomer = new LambdaInvoke(
      this,
      'CreateStripeCustomer',
      {
        lambdaFunction: props.createStripeCustomer,
        resultPath: '$.updateUser',
      }
    );

    const saveStripeId = new LambdaInvoke(this, 'SaveStripeId', {
      lambdaFunction: props.updateUser,
      resultPath: '$.user',
    });

    const createSetupIntent = new LambdaInvoke(this, 'CreateSetupIntent', {
      lambdaFunction: props.createSetupIntent,
      resultPath: '$.createSetupIntent',
    });

    const logGroup = new StepFunctionsLogGroup(this, 'SetupStripeIntentLogs');

    const definition = getUser
      .next(
        new Choice(this, 'Has stripe id?', {
          inputPath: '$',
        })
          .when(
            Condition.and(
              Condition.isPresent('$.user.Payload.stripeId'),
              Condition.isNotNull('$.user.Payload.stripeId')
            ),
            new Pass(this, 'Stripe Initialized')
          )
          .otherwise(createStripeCustomer.next(saveStripeId))
          .afterwards()
      )
      .next(createSetupIntent)
      .next(
        new Succeed(this, 'End', {
          outputPath: '$.createSetupIntent.Payload',
        })
      );

    this.state = new StateMachine(this, 'SetupStripeIntentStateMachine', {
      definition,
      timeout: Duration.minutes(5),
      stateMachineType: StateMachineType.EXPRESS,
      logs: {
        destination: logGroup,
        level: LogLevel.ALL,
      },
    });
  }
}

export default SetupStripeIntent;
