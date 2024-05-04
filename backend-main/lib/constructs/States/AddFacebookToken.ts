import {
  Choice,
  Condition,
  StateMachine,
  StateMachineType,
  Succeed,
  LogLevel,
  TaskInput,
  JsonPath,
  Parallel,
  Pass,
  Chain,
} from 'aws-cdk-lib/aws-stepfunctions';
import { Construct } from 'constructs';
import { IFunction } from 'aws-cdk-lib/aws-lambda';
import { LambdaInvoke } from 'aws-cdk-lib/aws-stepfunctions-tasks';
import { Duration } from 'aws-cdk-lib';
import StepFunctionsLogGroup from '../CloudWatch/StepFunctionsLogs';

interface AddFacebookTokenStepsProps {
  connectToFacebookBusiness: IFunction;
  createGroup: IFunction;
  getGroup: IFunction;
  updateGroup: IFunction;
  saveSocial: IFunction;
  saveAvatarFromUrl: IFunction;
  subscribeToFacebookWebhooks: IFunction;
}

class AddFacebookTokenSteps extends Construct {
  public readonly state: StateMachine;

  constructor(scope: Construct, id: string, props: AddFacebookTokenStepsProps) {
    super(scope, id);

    const subscribeToFacebookWebhooks = new LambdaInvoke(
      this,
      'SubscribeToFacebookWebhooks',
      {
        lambdaFunction: props.subscribeToFacebookWebhooks,
        resultPath: JsonPath.DISCARD,
        payload: TaskInput.fromObject({
          arguments: {
            pageId: JsonPath.stringAt('$.socialData.pageId'),
            pageAccessToken: JsonPath.stringAt('$.socialData.pageToken'),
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

    const connectToFacebookBusiness = new LambdaInvoke(
      this,
      'ConnectToFacebookBusiness',
      {
        lambdaFunction: props.connectToFacebookBusiness,
        inputPath: '$',
        payload: TaskInput.fromObject({
          arguments: {
            shortLivedAccessToken: JsonPath.stringAt(
              '$.input.shortLivedAccessToken'
            ),
            userId: JsonPath.stringAt('$.input.appScopedUserId'),
          },
        }),
      }
    ).next(
      new Choice(this, 'Is page choosen?')
        .when(
          Condition.isPresent('$.socialData.pageId'),
          // parallel to allow the silent fail
          new Parallel(this, 'Subscribe to webhooks', {
            resultPath: JsonPath.DISCARD,
          }).branch(subscribeToFacebookWebhooks)
        )
        .otherwise(
          new Pass(this, 'No page choosen', { resultPath: JsonPath.DISCARD })
        )
        .afterwards()
    );

    const createGroup = new LambdaInvoke(this, 'CreateGroup', {
      lambdaFunction: props.createGroup,
      inputPath: '$',
    });

    const getGroup = new LambdaInvoke(this, 'GetGroup', {
      lambdaFunction: props.getGroup,
      inputPath: '$',
    });

    const saveFacebookPage = new LambdaInvoke(this, 'SaveFacebookPage', {
      lambdaFunction: props.saveSocial,
      inputPath: '$',
      resultPath: '$.saveSocial',
      payload: TaskInput.fromObject({
        arguments: {
          groupId: JsonPath.stringAt('$.group.Payload.id'),
          social: JsonPath.stringAt('$.social.Payload'),
        },
      }),
    });

    const saveAvatarFromUrl = new LambdaInvoke(this, 'SaveAvatarFromUrl', {
      lambdaFunction: props.saveAvatarFromUrl,
      inputPath: '$',
      resultPath: '$.avatarUrl',
      payload: TaskInput.fromObject({
        arguments: {
          url: JsonPath.stringAt('$.social.Payload.socialData.avatarUrl'),
        },
      }),
    });

    const updateGroup = new LambdaInvoke(this, 'UpdateGroup', {
      lambdaFunction: props.updateGroup,
      inputPath: '$',
      resultPath: '$.updatedGroup',
      payload: TaskInput.fromObject({
        arguments: {
          id: JsonPath.stringAt('$.group.Payload.id'),
          update: {
            avatarUrl: JsonPath.stringAt('$.avatarUrl.Payload'),
          },
        },
      }),
    });

    const getUpdatedGroup = new LambdaInvoke(this, 'GetUpdateGroup', {
      lambdaFunction: props.getGroup,
      resultPath: '$.updatedGroup',
      inputPath: '$',
      payload: TaskInput.fromObject({
        input: {
          groupId: JsonPath.stringAt('$.group.Payload.id'),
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
        Chain.start(saveAvatarFromUrl).next(updateGroup)
      )
      .otherwise(getUpdatedGroup)
      .afterwards();

    const definition = new Parallel(
      this,
      'Fetch connection data and prepare group',
      { resultPath: '$.data' }
    )
      .branch(connectToFacebookBusiness)
      .branch(
        new Choice(this, 'Is group specified?', {
          inputPath: '$',
        })
          .when(Condition.isNotNull('$.input.groupId'), getGroup)
          .when(Condition.isNull('$.input.groupId'), createGroup)
          .afterwards()
      )
      .next(
        new Pass(this, 'Restructure State', {
          parameters: {
            'input.$': '$.input',
            'social.$': '$.data[0]',
            'group.$': '$.data[1]',
          },
        })
      )
      .next(saveFacebookPage)
      .next(choiceBasedOnAvatarUrl)
      .next(
        new Succeed(this, 'Token added', {
          outputPath: '$.updatedGroup',
        })
      );

    const logGroup = new StepFunctionsLogGroup(
      this,
      'AddFacebookTokenStepsGroup'
    );

    this.state = new StateMachine(this, 'AddFacebookTokenStateMachine', {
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

export default AddFacebookTokenSteps;
