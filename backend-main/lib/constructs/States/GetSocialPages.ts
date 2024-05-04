import { Construct } from 'constructs';
import {
  Choice,
  Condition,
  JsonPath,
  LogLevel,
  Pass,
  Result,
  StateMachine,
  StateMachineType,
  Succeed,
  TaskInput,
} from 'aws-cdk-lib/aws-stepfunctions';
import { IFunction } from 'aws-cdk-lib/aws-lambda';
import { LambdaInvoke } from 'aws-cdk-lib/aws-stepfunctions-tasks';
import StepFunctionsLogGroup from '../CloudWatch/StepFunctionsLogs';
import { Duration } from 'aws-cdk-lib';
import { SocialType } from '@prisma/client';

// TODO: To rethink changing name from 'page' to '(social)asset' to prepare for other types of socials
interface GetSocialPagesStepsProps {
  getSocial: IFunction;
  getFacebookPages: IFunction;
}

class GetSocialPagesSteps extends Construct {
  public readonly state: StateMachine;

  constructor(scope: Construct, id: string, props: GetSocialPagesStepsProps) {
    super(scope, id);

    const getSocial = new LambdaInvoke(this, 'GetSocial', {
      lambdaFunction: props.getSocial,
      resultPath: '$.social',
      inputPath: '$',
      payload: TaskInput.fromObject({
        arguments: {
          groupId: JsonPath.stringAt('$.input.groupId'),
          socialId: JsonPath.stringAt('$.input.socialId'),
        },
      }),
    });

    const getFacebookPages = new LambdaInvoke(this, 'GetFacebookPages', {
      lambdaFunction: props.getFacebookPages,
      resultPath: '$.socialPages',
      inputPath: '$',
      payload: TaskInput.fromObject({
        arguments: {
          social: JsonPath.objectAt('$.social.Payload'),
        },
      }),
    });

    const getFacebookPagesWithInstagram = new LambdaInvoke(
      this,
      'GetFacebookPagesWithInstagram',
      {
        lambdaFunction: props.getFacebookPages,
        resultPath: '$.socialPages',
        inputPath: '$',
        payload: TaskInput.fromObject({
          arguments: {
            social: JsonPath.objectAt('$.social.Payload'),
            withInstagram: true,
          },
        }),
      }
    );

    const definition = getSocial
      .next(
        new Choice(this, 'What is the type of social?', {
          inputPath: '$',
        })
          .when(
            Condition.stringEquals(
              '$.social.Payload.type',
              SocialType.facebook
            ),
            getFacebookPages
          )
          .when(
            Condition.stringEquals(
              '$.social.Payload.type',
              SocialType.instagram
            ),
            getFacebookPagesWithInstagram
          )
          .otherwise(
            new Pass(this, 'Social not supported to get pages', {
              result: Result.fromObject({
                Payload: [],
              }),
            })
          )
          .afterwards()
      )
      .next(
        new Succeed(this, 'Social pages fetched', {
          outputPath: '$.socialPages',
        })
      );

    const logGroup = new StepFunctionsLogGroup(
      this,
      'GetSocialPagesStepsGroup'
    );

    this.state = new StateMachine(this, 'GetSocialPagesStateMachine', {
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

export default GetSocialPagesSteps;
