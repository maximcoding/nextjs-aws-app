import { Construct } from 'constructs';
import {
  Chain,
  Choice,
  Condition,
  JsonPath,
  LogLevel,
  Parallel,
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

interface SetSocialPageStepsProps {
  getSocial: IFunction;
  setFacebookPage: IFunction;
  saveSocial: IFunction;
  setInstagramPage: IFunction;
  updateGroup: IFunction;
  saveAvatarFromUrl: IFunction;
  subscribeToFacebookWebhooks: IFunction;
  telemetryPageSelected: IFunction;
  connectToPlaceholder: IFunction;
}

class SetSocialPageSteps extends Construct {
  public readonly state: StateMachine;

  constructor(scope: Construct, id: string, props: SetSocialPageStepsProps) {
    super(scope, id);

    const getSocial = new LambdaInvoke(this, 'GetSocial', {
      lambdaFunction: props.getSocial,
      resultPath: '$.social',
      payload: TaskInput.fromObject({
        arguments: {
          groupId: JsonPath.stringAt('$.input.groupId'),
          socialId: JsonPath.stringAt('$.input.socialId'),
        },
      }),
    });

    const subscribeToFacebookWebhooks = new LambdaInvoke(
      this,
      'SubscribeToFacebookWebhooks',
      {
        lambdaFunction: props.subscribeToFacebookWebhooks,
        resultPath: JsonPath.DISCARD,
        payload: TaskInput.fromObject({
          arguments: {
            pageId: JsonPath.stringAt('$.social.Payload.socialData.pageId'),
            pageAccessToken: JsonPath.stringAt(
              '$.social.Payload.socialData.pageToken'
            ),
          },
        }),
      }
    ).addCatch(
      new Pass(this, 'Subscribe to webhook failed. Suppressing...', {
        resultPath: JsonPath.DISCARD,
      }),
      {
        resultPath: JsonPath.DISCARD,
      }
    );

    const integrateWithPlaceholderForPartiallyIntegrated = new LambdaInvoke(
      this,
      'Integrate with dummy page when user does not have business permission',
      {
        lambdaFunction: props.connectToPlaceholder,
        payload: TaskInput.fromObject({
          arguments: {
            groupId: JsonPath.stringAt('$.input.groupId'),
            error: JsonPath.stringAt('$.error'),
          },
        }),
        resultPath: '$.group',
      }
    );

    // parallel to allow the silent fail
    const subscribeToFacebookWebhooksParallel = new Parallel(
      this,
      'Subscribe to webhooks',
      {
        resultPath: JsonPath.DISCARD,
      }
    ).branch(subscribeToFacebookWebhooks);

    const setFacebookPage = new LambdaInvoke(this, 'setFacebookPage', {
      lambdaFunction: props.setFacebookPage,
      resultPath: '$.social',
      payload: TaskInput.fromObject({
        arguments: {
          longLivedAccessToken: JsonPath.stringAt(
            '$.social.Payload.accessToken'
          ),
          pageId: JsonPath.stringAt('$.input.pageId'),
          userId: JsonPath.stringAt('$.social.Payload.socialData.fbUserId'),
          customIntegration: JsonPath.stringAt('$.input.customIntegration'),
        },
      }),
    })
      .addCatch(
        integrateWithPlaceholderForPartiallyIntegrated.next(
          new Succeed(this, 'Custom social integrated', {
            outputPath: '$.group',
          })
        ),
        {
          resultPath: '$.error',
        }
      )
      .next(subscribeToFacebookWebhooksParallel);

    const setInstagramPage = new LambdaInvoke(this, 'setInstagramPage', {
      lambdaFunction: props.setInstagramPage,
      resultPath: '$.social',
      payload: TaskInput.fromObject({
        arguments: {
          longLivedAccessToken: JsonPath.stringAt(
            '$.social.Payload.accessToken'
          ),
          pageId: JsonPath.stringAt('$.input.pageId'),
          userId: JsonPath.stringAt('$.social.Payload.socialData.fbUserId'),
        },
      }),
    });

    const updateSocial = new LambdaInvoke(this, 'Save Social to DB', {
      lambdaFunction: props.saveSocial,
      resultPath: '$.updatedSocial',
      payload: TaskInput.fromObject({
        arguments: {
          social: JsonPath.stringAt('$.social.Payload'),
          groupId: JsonPath.stringAt('$.input.groupId'),
        },
      }),
    });

    const updateGroupName = new LambdaInvoke(this, 'UpdateGroupName', {
      lambdaFunction: props.updateGroup,
      resultPath: '$.group',
      payload: TaskInput.fromObject({
        arguments: {
          id: JsonPath.stringAt('$.input.groupId'),
          update: {
            businessName: JsonPath.stringAt(
              '$.social.Payload.socialData.pageName'
            ),
          },
        },
      }),
    });

    const saveAvatarFromUrl = new LambdaInvoke(this, 'SaveAvatarFromUrl', {
      lambdaFunction: props.saveAvatarFromUrl,
      resultPath: '$.avatarUrl',
      payload: TaskInput.fromObject({
        arguments: {
          url: JsonPath.stringAt('$.social.Payload.socialData.avatarUrl'),
        },
      }),
    });

    const updateGroupAvatarAndName = new LambdaInvoke(
      this,
      'UpdateGroupAvatarAndName',
      {
        lambdaFunction: props.updateGroup,
        resultPath: '$.group',
        payload: TaskInput.fromObject({
          arguments: {
            id: JsonPath.stringAt('$.input.groupId'),
            update: {
              avatarUrl: JsonPath.stringAt('$.avatarUrl.Payload'),
              businessName: JsonPath.stringAt(
                '$.social.Payload.socialData.pageName'
              ),
            },
          },
        }),
      }
    );

    const sendTelemetryInfo = new LambdaInvoke(this, 'Send info to Zapier', {
      lambdaFunction: props.telemetryPageSelected,
      resultPath: JsonPath.DISCARD,
      payload: TaskInput.fromObject({
        arguments: {
          groupId: JsonPath.stringAt('$.input.groupId'),
          socialData: JsonPath.stringAt('$.social.Payload.socialData'),
        },
      }),
    });

    const choiceBasedOnAvatarUrl = new Choice(
      this,
      'Does avatarUrl exists in socialData?',
      {
        comment:
          'Check if avatarUrl exists and invoke saveAvatarFromUrl Lambda if it does',
      }
    )
      .when(
        Condition.isPresent('$.social.Payload.socialData.avatarUrl'),
        Chain.start(saveAvatarFromUrl).next(updateGroupAvatarAndName)
      )
      .otherwise(updateGroupName)
      .afterwards();

    const succeed = new Succeed(this, 'Social saved', {
      outputPath: '$.group',
    });

    const definition = getSocial
      .next(
        new Choice(this, 'What is the type of social?')
          .when(
            Condition.stringEquals(
              '$.social.Payload.type',
              SocialType.facebook
            ),
            setFacebookPage
          )
          .when(
            Condition.stringEquals(
              '$.social.Payload.type',
              SocialType.instagram
            ),
            setInstagramPage
          )
          .otherwise(
            new Pass(this, 'Social not supported to set pages', {
              result: Result.fromObject({
                Payload: [],
              }),
            })
          )
          .afterwards()
      )
      .next(updateSocial)
      .next(choiceBasedOnAvatarUrl)
      .next(
        sendTelemetryInfo.addCatch(succeed, {
          resultPath: JsonPath.DISCARD,
        })
      )
      .next(succeed);

    const logGroup = new StepFunctionsLogGroup(this, 'SetSocialPageStepsGroup');

    this.state = new StateMachine(this, 'SetSocialPageStateMachine', {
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

export default SetSocialPageSteps;
