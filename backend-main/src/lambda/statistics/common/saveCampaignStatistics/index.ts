import { Context, Callback } from 'aws-lambda';
import { z } from 'zod';
import _chunk from 'lodash/chunk';
import {
  DocumentClient,
  getClient,
  getUniqueDate,
} from '@utils/dynamo-db-client';
import {
  CommercialStatistic,
  RangeSummary,
  RangeSummaryWithAdSetId,
  SocialStatistics,
  Statistic,
} from '../../validators';

export type SaveCampaignStatisticsEvent = {
  arguments: {
    socialStatistics: SocialStatistics[];
    commercialStatistics: CommercialStatistic[];
    summaries?: RangeSummaryWithAdSetId[];
  };
};

const TABLE_NAME = process.env.TABLE_NAME;

const combineCommercialAndAudienceStatistics = (
  commercialStatistics: CommercialStatistic[],
  socialStatistics: SocialStatistics[],
  rangeSummaries: RangeSummaryWithAdSetId[]
): Statistic[] => {
  const campaignStatistics = commercialStatistics.map(
    (commercial): Statistic | null => {
      const relatedAudienceStatistics = socialStatistics.find(
        ({ adSetId }) => adSetId === commercial.adSetId
      );

      if (!relatedAudienceStatistics) {
        return null;
      }

      const summaries: RangeSummary[] = rangeSummaries
        .filter((summary) => summary.adSetId === commercial.adSetId)
        .map(({ previousScope, currentScope, rangeType }) => ({
          previousScope,
          currentScope,
          rangeType,
        }));

      return {
        adSetId: commercial.adSetId,
        summaries: summaries,
        conversion: commercial.conversion,
        customerBase: relatedAudienceStatistics.customerBase,
        revenue: commercial.revenue,
        type: commercial.type,
        social: relatedAudienceStatistics.social,
        createdForDay: getUniqueDate(
          new Date(relatedAudienceStatistics.createdForDay)
        ),
      };
    }
  );

  return campaignStatistics.filter((statistic): statistic is Statistic =>
    Boolean(statistic)
  );
};

export const handler = async (
  event: SaveCampaignStatisticsEvent,
  context: Context,
  callback: Callback,
  documentClient?: DocumentClient
): Promise<Statistic[] | undefined> => {
  console.log(event, context);

  try {
    if (!TABLE_NAME) {
      throw new Error(`Missing table name: ${TABLE_NAME}`);
    }

    const socialStatistics = z
      .array(SocialStatistics)
      .parse(event?.arguments?.socialStatistics);

    const commercialStatistics = z
      .array(CommercialStatistic)
      .parse(event?.arguments?.commercialStatistics);

    const summaries = event?.arguments?.summaries
      ? z.array(RangeSummaryWithAdSetId).parse(event?.arguments?.summaries)
      : [];

    const statistics = combineCommercialAndAudienceStatistics(
      commercialStatistics,
      socialStatistics,
      summaries
    );

    /*
    Single DynamDB request accepts up to 25 items with total size of 14MB. So I've split the orders to groups of 20 (just to be safe)
    src: https://docs.aws.amazon.com/amazondynamodb/latest/APIReference/API_BatchWriteItem.html
    */
    const chunks = _chunk(statistics, 20);

    const docClient = getClient(documentClient);

    await Promise.all(
      chunks.map(
        (chunk) =>
          new Promise((res, rej) => {
            docClient.batchWrite(
              {
                RequestItems: {
                  [TABLE_NAME]: chunk.map((data) => ({
                    PutRequest: {
                      Item: data,
                    },
                  })),
                },
              },
              // Why callback, not .promise()? Seems like promise() is bugged in version 2 and resolves too soon
              (err, data) => {
                if (err) {
                  rej(err);
                }
                res(data);
              }
            );
          })
      )
    );
    return statistics;
  } catch (err) {
    console.log('Failed to save campaign statistics: ', err.message);
    callback(err, event);
    return;
  }
};
