import {
  StateMachine,
  StateMachineType,
  Succeed,
  LogLevel,
  TaskInput,
  JsonPath,
  Map,
  Parallel,
} from 'aws-cdk-lib/aws-stepfunctions';
import { Construct } from 'constructs';
import { IFunction } from 'aws-cdk-lib/aws-lambda';
import { LambdaInvoke } from 'aws-cdk-lib/aws-stepfunctions-tasks';
import { Duration } from 'aws-cdk-lib';
import StepFunctionsLogGroup from '../CloudWatch/StepFunctionsLogs';

interface CreateAudiencesForStoreProps {
  createFacebookAudience: IFunction;
  saveStoreAudience: IFunction;
  findMissingSharedAudiences: IFunction;
  saveSharedAudience: IFunction;
}

class CreateAudiencesForStore extends Construct {
  public readonly state: StateMachine;

  constructor(
    scope: Construct,
    id: string,
    props: CreateAudiencesForStoreProps
  ) {
    super(scope, id);

    const createStoreFacebookAudience = new LambdaInvoke(
      this,
      'CreateStoreFacebookAudience',
      {
        lambdaFunction: props.createFacebookAudience,
        payload: TaskInput.fromObject({
          arguments: {
            name: JsonPath.format(
              'Audience for the store "{}"',
              JsonPath.stringAt('$.input.store.id')
            ),
          },
        }),
        resultPath: '$.createStoreAudience',
      }
    );

    const saveStoreAudience = new LambdaInvoke(this, 'SaveStoreAudience', {
      lambdaFunction: props.saveStoreAudience,
      payload: TaskInput.fromObject({
        arguments: {
          audience: JsonPath.stringAt('$.createStoreAudience.Payload'),
          storeId: JsonPath.stringAt('$.input.store.id'),
        },
      }),
      resultPath: '$.createStoreAudience',
    });

    const findMissingSharedAudiences = new LambdaInvoke(
      this,
      'FindMissingSharedAudiences',
      {
        lambdaFunction: props.findMissingSharedAudiences,
        resultPath: '$.missingSharedAudiences',
        payload: TaskInput.fromObject({
          arguments: {
            store: JsonPath.stringAt('$.input.store'),
          },
        }),
      }
    );

    const createSharedFacebookAudience = new LambdaInvoke(
      this,
      'CreateSharedFacebookAudience',
      {
        lambdaFunction: props.createFacebookAudience,
        resultPath: '$.createAudience',
        payload: TaskInput.fromObject({
          arguments: {
            name: JsonPath.stringAt('$.createSharedAudience.name'),
          },
        }),
      }
    );

    const saveSharedAudience = new LambdaInvoke(this, 'SaveSharedAudience', {
      lambdaFunction: props.saveSharedAudience,
      resultPath: '$.sharedAudience',
      payload: TaskInput.fromObject({
        arguments: {
          audience: JsonPath.stringAt('$.createAudience.Payload'),
          filterType: JsonPath.stringAt('$.createSharedAudience.filterType'),
          filterValue: JsonPath.stringAt('$.createSharedAudience.filterValue'),
        },
      }),
    });

    const mapThroughSharedAudiences = new Map(
      this,
      'Iterate through shared audiences',
      {
        maxConcurrency: 10,
        itemsPath: JsonPath.stringAt('$.missingSharedAudiences.Payload'),
        parameters: {
          'createSharedAudience.$': '$$.Map.Item.Value',
        },
      }
    ).iterator(createSharedFacebookAudience.next(saveSharedAudience));

    const definition = new Parallel(this, 'CreateAudiencesForStore')
      .branch(createStoreFacebookAudience.next(saveStoreAudience))
      .branch(findMissingSharedAudiences.next(mapThroughSharedAudiences))
      .next(
        new Succeed(this, 'Create audiences for store finished', {
          outputPath: '$',
        })
      );

    const logGroup = new StepFunctionsLogGroup(
      this,
      'CreateAudiencesForStoreStepsGroup'
    );

    this.state = new StateMachine(this, 'CreateAudiencesForStoreStateMachine', {
      definition,
      timeout: Duration.minutes(30),
      stateMachineType: StateMachineType.STANDARD,
      logs: {
        destination: logGroup,
        level: LogLevel.ALL,
      },
    });
  }
}

export default CreateAudiencesForStore;
