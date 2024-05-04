import { Callback, Context } from 'aws-lambda';
import { PrismaClient, getClient as getPrismaClient } from '@utils/prisma';
import {
  DocumentClient,
  getClient as getDocumentClient,
} from '@utils/dynamo-db-client';
import { GraphQLEvent } from '../../../types';
import { CampaignStatistic, Statistic } from '../../validators';
import { Campaign } from '../../../campaign/validators';
import { z } from 'zod';
import _groupBy from 'lodash/groupBy';
import { format } from 'date-fns';
import { fromCampaignStatisticArrayToCampaignStatistics } from '../../mappers';

type GetGroupStatisticsEvent = GraphQLEvent<{ groupId: string }>;

type GetCampaignStatisticsProps = {
  campaign: Campaign;
  documentClient: DocumentClient;
};

const TABLE_NAME = process.env.TABLE_NAME;

const getCampaignStatistics = async ({
  campaign,
  documentClient,
}: GetCampaignStatisticsProps): Promise<CampaignStatistic> => {
  if (!TABLE_NAME) {
    throw new Error(`Missing DynamoDB table name: ${TABLE_NAME}`);
  }

  const adSets = campaign.adSets?.map((adSet, index) => ({
    key: `:adSet${index}`,
    value: adSet.id,
  }));

  if (!adSets || adSets?.length <= 0) {
    return {
      storeId: campaign.storeId,
      campaignId: campaign.id,
      adSetsStatistics: [],
    };
  }

  const results = await Promise.all(
    adSets.map(({ key, value }) =>
      documentClient
        .query({
          TableName: TABLE_NAME,
          KeyConditionExpression: `adSetId = ${key}`,
          ExpressionAttributeValues: { [key]: value },
          ScanIndexForward: false,
        })
        .promise()
    )
  );

  const flattenedResult = ([] as Statistic[]).concat(
    ...results
      .map((result) => results && result.Items)
      .filter((statistics): statistics is Statistic[] => Boolean(statistics))
  );

  const statistics = z.array(Statistic).parse(flattenedResult);
  const groupedByAudienceAndDate = _groupBy(
    statistics,
    (statistic) =>
      `${statistic.adSetId}_${format(
        new Date(statistic.createdForDay),
        'yyyy-MM-dd'
      )}`
  );

  // choose only one statistic per day
  const filteredStatistics = Object.values(groupedByAudienceAndDate).map(
    (values) => values[0]
  );

  const adSetsStatistics =
    fromCampaignStatisticArrayToCampaignStatistics(filteredStatistics);

  return {
    storeId: campaign.storeId,
    campaignId: campaign.id,
    adSetsStatistics,
  };
};

export const handler = async (
  event: GetGroupStatisticsEvent,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient,
  documentClient?: DocumentClient
): Promise<Awaited<CampaignStatistic>[]> => {
  console.log(JSON.stringify({ event, context }));

  try {
    const { groupId } = event.arguments;

    if (!groupId) {
      throw new Error('Missing group ID');
    }

    const prisma = await getPrismaClient(prismaClient);

    const stores = await prisma.store.findMany({
      where: {
        groupId,
      },
    });

    if (!stores) {
      throw new Error('Stores not found');
    }

    const storesIds = stores.map(({ id }) => id);

    console.log(
      `Found stores (count: ${stores.length}) with IDs: `,
      JSON.stringify(storesIds)
    );

    const campaigns = await prisma.campaign.findMany({
      where: {
        storeId: {
          in: storesIds,
        },
      },
      include: {
        adSets: {
          include: {
            content: true,
            sharedAudiences: true,
            storeAudiences: true,
          },
        },
      },
    });

    if (!campaigns) {
      throw new Error('Campaigns not found');
    }

    console.log(
      `Found campaigns (count: ${campaigns.length}) with IDs: `,
      JSON.stringify(campaigns.map(({ id, storeId }) => ({ id, storeId })))
    );

    const document = getDocumentClient(documentClient);

    return await Promise.all(
      campaigns.map((campaign) =>
        getCampaignStatistics({ campaign, documentClient: document })
      )
    );
  } catch (error) {
    console.error(
      'Getting group statistics failed with an error: ',
      error.message
    );

    return [];
  }
};
