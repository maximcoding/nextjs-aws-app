import { Callback, Context } from 'aws-lambda';
import {
  SocialContentResponseType,
  isSocialContentResponse,
} from '../../social/validators';
import { StepFunctions } from 'aws-sdk';
import { GraphQLEvent } from '../../types';

export const handler = async (
  event: GraphQLEvent<{
    groupId: string;
    igNextUrl?: string;
    fbNextUrl?: string;
  }>,
  _: Context,
  callback: Callback
): Promise<SocialContentResponseType | void> => {
  console.log({ event });

  try {
    const input = event.arguments;

    if (!input.groupId) {
      console.log('Missing group id');
      throw new Error('Get social content failed due to missing group id');
    }

    const stateMachineArn = process.env.STATE_MACHINE_ARN;

    if (!stateMachineArn) {
      console.log('No state machine ARN');
      throw new Error(
        'Get social content failed due to missing state machine ARN'
      );
    }

    const stepfunctions = new StepFunctions();

    const result = await stepfunctions
      .startSyncExecution({
        stateMachineArn,
        input: JSON.stringify({
          input: {
            ...input,
            igNextUrl: input.igNextUrl ?? '',
            fbNextUrl: input.fbNextUrl ?? '',
          },
          originalEvent: event,
        }),
      })
      .promise();

    if (!result.output) {
      console.log('No output found for step functions');
      console.log(JSON.stringify(result.error));
      throw new Error('Missing output');
    }

    const { contentFacebook, contentInstagram, igNextUrl, fbNextUrl } =
      JSON.parse(result.output);

    const res = {
      content: [...contentFacebook, ...contentInstagram],
      igNextUrl,
      fbNextUrl,
    };

    if (isSocialContentResponse(res)) {
      return res;
    }

    console.error(JSON.stringify({ res }));
    throw new Error('Wrong structure of response');
  } catch (error) {
    console.log('Get social content failed: ', error.message);
    callback(error, event);
  }
};
