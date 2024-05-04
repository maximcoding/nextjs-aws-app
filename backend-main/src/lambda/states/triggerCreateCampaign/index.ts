import { StepFunctions } from 'aws-sdk';
import { Callback, Context } from 'aws-lambda';
import { GraphQLEvent } from '../../types';
import { CreateCampaign } from '../../campaign/validators';
import { CreateCampaignResponse } from './validation';

const DUMMY_CAMPAIGN_POSTS_REMOTE_IDS = [
  '226925100224341',
  '224090940507757',
  '209708478612670',
];

export const handler = async (
  event: GraphQLEvent<{
    campaignName: string;
    storeId: string;
    groupId: string;
    contentRemoteIds: string[];
    paymentMethodId: string;
    priceId: string;
    adViewsCommitment?: string;
    customersCommitment?: string;
    partiallyIntegrated?: boolean;
  }>,
  _: Context,
  callback: Callback
): Promise<CreateCampaignResponse | void> => {
  console.log(JSON.stringify({ event }));

  try {
    const input: CreateCampaign = event.arguments;

    if (input.partiallyIntegrated) {
      console.log(
        'Partially integrated social - setting prepared content remote IDs'
      );

      input.contentRemoteIds = DUMMY_CAMPAIGN_POSTS_REMOTE_IDS;
    }

    CreateCampaign.parse(input);

    const stateMachineArn = process.env.STATE_MACHINE_ARN;
    const stepfunctions = new StepFunctions();

    if (stateMachineArn) {
      // wait for the flow to finish, as the user must be in the group before he is logged in
      const result = await stepfunctions
        .startSyncExecution({
          stateMachineArn,
          input: JSON.stringify({
            input,
            originalEvent: event,
            identity: event.identity,
          }),
        })
        .promise();

      if (!result.output) {
        console.log('No output found for step functions');
        console.log(JSON.stringify(result.error));
        throw new Error('Missing output');
      }
      const {
        campaign: { Payload: campaign },
        stripeSubscription: { Payload: subscription },
      } = JSON.parse(result.output);

      const response = {
        campaign,
        subscription,
      };

      CreateCampaignResponse.parse(response);

      return response;
    } else {
      console.log('no state machine ARN');
    }

    callback(null, event);
  } catch (error) {
    console.log(`Create campaign failed: ${error.message}`);

    callback(error, event);
  }
};
