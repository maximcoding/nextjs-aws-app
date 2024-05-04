import { Callback, Context } from 'aws-lambda';
import { getClient as getSsmClient } from '@utils/ssm-provider';
import { CampaignCommitmentOptions } from '../../validators';

export const handler = async (
  event: unknown,
  context: Context,
  callback: Callback
): Promise<CampaignCommitmentOptions | void> => {
  console.log(event, context);

  try {
    const ssmClient = getSsmClient();

    const campaignCommitmentOptions = await ssmClient.getProperty<{
      idealAdFrequency: Record<string, unknown>;
      adViewsRate: Record<string, unknown>;
    }>('campaign-commitment-options', true);

    console.log(
      'Campaign Commitment options: ',
      JSON.stringify(campaignCommitmentOptions)
    );

    if (!campaignCommitmentOptions) {
      throw new Error('Missing campaign commitment options property');
    }

    if (typeof campaignCommitmentOptions === 'string') {
      throw new Error('Campaign commitment options have invalid type');
    }

    return {
      idealAdFrequency: JSON.stringify(
        campaignCommitmentOptions.idealAdFrequency
      ),
      adViewsRate: JSON.stringify(campaignCommitmentOptions.adViewsRate),
    };
  } catch (error) {
    console.log('Failed to get campaign commitment options: ', error.message);
    callback(error, null);
  }
};
