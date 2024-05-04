import { Construct } from 'constructs';
import {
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
import { Duration } from 'aws-cdk-lib';
import StepFunctionsLogGroup from '../CloudWatch/StepFunctionsLogs';

interface GetSocialContentStepsProps {
  getGroupSocials: IFunction;
  getFacebookContent: IFunction;
  getInstagramContent: IFunction;
  triggerSaveSocialContent: IFunction;
}

class GetSocialContentSteps extends Construct {
  public readonly state: StateMachine;

  constructor(scope: Construct, id: string, props: GetSocialContentStepsProps) {
    super(scope, id);

    const getGroupSocials = new LambdaInvoke(this, 'GetGroupSocialsJob', {
      lambdaFunction: props.getGroupSocials,
      resultPath: '$.groupSocials',
      payload: TaskInput.fromObject({
        arguments: {
          groupId: JsonPath.stringAt('$.input.groupId'),
        },
      }),
    });

    const getFacebookContent = new LambdaInvoke(this, 'GetFacebookContentJob', {
      lambdaFunction: props.getFacebookContent,
      payload: TaskInput.fromObject({
        arguments: {
          pageId: JsonPath.stringAt(
            '$.groupSocials.Payload.facebook.socialData.pageId'
          ),
          pageAccessToken: JsonPath.stringAt(
            '$.groupSocials.Payload.facebook.socialData.pageToken'
          ),
          url: JsonPath.stringAt('$.input.fbNextUrl'),
        },
      }),
    });

    const getInstagramContent = new LambdaInvoke(
      this,
      'GetInstagramContentJob',
      {
        lambdaFunction: props.getInstagramContent,
        payload: TaskInput.fromObject({
          arguments: {
            pageId: JsonPath.stringAt(
              '$.groupSocials.Payload.instagram.socialData.pageId'
            ),
            igUserId: JsonPath.stringAt(
              '$.groupSocials.Payload.instagram.socialData.igUserId'
            ),
            accessToken: JsonPath.stringAt(
              '$.groupSocials.Payload.instagram.accessToken'
            ),
            url: JsonPath.stringAt('$.input.igNextUrl'),
          },
        }),
      }
    );

    const triggerSaveSocialContent = new LambdaInvoke(
      this,
      'TriggerSaveSocialContentJob',
      {
        lambdaFunction: props.triggerSaveSocialContent,
        resultPath: '$.saveSocialContentStatus',
        payload: TaskInput.fromObject({
          input: {
            groupId: JsonPath.stringAt('$.input.groupId'),
            socialContentFacebook: JsonPath.listAt('$.contentFacebook'),
            socialContentInstagram: JsonPath.listAt('$.contentInstagram'),
          },
        }),
      }
    );

    const logGroup = new StepFunctionsLogGroup(this, 'GetSocialContentSteps');

    const definition = getGroupSocials
      .next(
        new Parallel(this, 'GetSocialContentByPlatform', {
          resultPath: '$.data',
        })
          .branch(
            new Choice(this, 'Is Facebook connected?', { inputPath: '$' })
              .when(
                Condition.isNotNull('$.groupSocials.Payload.facebook'),
                getFacebookContent
              )
              .otherwise(
                new Pass(this, 'Facebook not connected', {
                  result: Result.fromObject({
                    Payload: { content: [], url: '' },
                  }),
                })
              )
              .afterwards()
          )
          .branch(
            new Choice(this, 'Is Instagram connected?', { inputPath: '$' })
              .when(
                Condition.isNotNull('$.groupSocials.Payload.instagram'),
                getInstagramContent
              )
              .otherwise(
                new Pass(this, 'Instagram not connected', {
                  result: Result.fromObject({
                    Payload: { content: [], url: '' },
                  }),
                })
              )
              .afterwards()
          )
          .next(
            new Pass(this, 'Restructure State', {
              parameters: {
                'input.$': '$.input',
                'contentFacebook.$': '$.data[0].Payload.content',
                'contentInstagram.$': '$.data[1].Payload.content',
                'fbNextUrl.$': '$.data[0].Payload.url',
                'igNextUrl.$': '$.data[1].Payload.url',
              },
            })
          )
      )
      .next(triggerSaveSocialContent)
      .next(new Succeed(this, 'Social Content retrieved', { outputPath: '$' }));

    this.state = new StateMachine(this, 'GetSocialContentStepsStateMachine', {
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

export default GetSocialContentSteps;
