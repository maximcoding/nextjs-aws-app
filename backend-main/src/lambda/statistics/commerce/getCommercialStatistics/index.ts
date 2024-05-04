import _groupBy from 'lodash/groupBy';
import { Context, Callback } from 'aws-lambda';
import { startOfDay, endOfDay, addDays } from 'date-fns';
import {
  PrismaClient,
  getClient,
  OrderConversion,
  AdSetType,
  Order,
} from '@utils/prisma';
import { CurrencyUtils, getCurrencyUtils } from '@utils/currency-utils';
import { Campaign } from '../../../campaign/validators';
import { CommercialStatistic } from '../../validators';
import { DEFAULT_CURRENCY } from '../../../../constants';

export type GetCommercialStatisticsEvent = {
  arguments: {
    campaign: Campaign;
    date: string;
  };
};

const getStatisticsFromOrders = async (
  orders: Order[],
  adSetId: string,
  type: OrderConversion,
  currencyUtils: CurrencyUtils
): Promise<CommercialStatistic> => {
  const revenuesByCurrencies = orders.reduce((acc, { currency, price }) => {
    const existingKeys = Object.keys(acc);

    if (existingKeys.includes(currency)) {
      return {
        ...acc,
        [currency]: acc[currency] + parseInt(price),
      };
    }

    return {
      ...acc,
      [currency]: parseInt(price),
    };
  }, {} as Record<string, number>);

  const foundCurrencies = Object.keys(revenuesByCurrencies);

  const currenciesToConvert = foundCurrencies.filter(
    (currency) => currency !== DEFAULT_CURRENCY
  );

  console.log(
    JSON.stringify({
      revenuesByCurrencies,
      foundCurrencies,
      currenciesToConvert,
    })
  );

  const conversionResult = await Promise.all(
    currenciesToConvert.map((currency) =>
      currencyUtils.convertFrom({
        from: currency,
        to: DEFAULT_CURRENCY,
        amount: revenuesByCurrencies[currency],
      })
    )
  );

  console.log(JSON.stringify({ conversionResult }));

  const revenue = [
    ...conversionResult,
    revenuesByCurrencies[DEFAULT_CURRENCY] || 0,
  ].reduce((summary, amount) => summary + amount, 0);

  return {
    revenue,
    conversion: orders.length,
    adSetId,
    type: type === OrderConversion.new ? AdSetType.new : AdSetType.returning,
  };
};

const getStatisticForDay = async (
  {
    statisticDate,
    thresholdDate,
    storeId,
    newAdSetId,
    returningAdSetId,
  }: {
    statisticDate: Date;
    thresholdDate: Date;
    storeId: string;
    newAdSetId?: string;
    returningAdSetId?: string;
  },
  prismaClient: PrismaClient,
  currencyUtils: CurrencyUtils
) => {
  // all orders done during the day
  const ordersOfTheDay = await prismaClient.order.findMany({
    where: {
      storeId,
      createTime: {
        gte: startOfDay(statisticDate),
        lte: endOfDay(statisticDate),
      },
    },
  });

  console.log('Found orders or the day: ', ordersOfTheDay.length);

  // consumers that bought something within threshold range
  const nonConvertibleOrders = await prismaClient.order.findMany({
    where: {
      storeId,
      createTime: {
        gt: startOfDay(thresholdDate),
        lt: startOfDay(statisticDate),
      },
    },
  });

  console.log('Non convertible orders: ', nonConvertibleOrders.length);

  const convertedOrders = ordersOfTheDay.filter((orderOfTheDay) => {
    return !nonConvertibleOrders.find(
      (nonConvertibleOrder) =>
        orderOfTheDay.consumerId === nonConvertibleOrder.consumerId
    );
  });

  console.log('Converted orders: ', convertedOrders.length);

  const groupedOrders = _groupBy(convertedOrders, 'conversion');

  return [
    newAdSetId
      ? await getStatisticsFromOrders(
          groupedOrders[OrderConversion.new] || [],
          newAdSetId,
          OrderConversion.new,
          currencyUtils
        )
      : null,
    returningAdSetId
      ? await getStatisticsFromOrders(
          groupedOrders[OrderConversion.returning] || [],
          returningAdSetId,
          OrderConversion.returning,
          currencyUtils
        )
      : null,
  ].filter((statistic): statistic is CommercialStatistic => Boolean(statistic));
};

export const handler = async (
  event: GetCommercialStatisticsEvent,
  context: Context,
  callback: Callback,
  prismaClient?: PrismaClient,
  _currencyUtils?: CurrencyUtils
): Promise<CommercialStatistic[] | void> => {
  console.log(JSON.stringify({ event, context }));

  try {
    const campaign = Campaign.parse(event?.arguments?.campaign);

    if (!event?.arguments?.date) {
      throw new Error('Date not found!');
    }

    const prisma = await getClient(prismaClient);

    const newAdSet = campaign.adSets?.find(
      ({ adSetType }) => adSetType === AdSetType.new
    );

    const returningAdSet = campaign.adSets?.find(
      ({ adSetType }) => adSetType === AdSetType.returning
    );

    console.log(JSON.stringify({ newAdSet, returningAdSet }));

    const date = new Date(event.arguments.date);

    const store = await prisma.store.findUnique({
      where: {
        id: campaign.storeId,
      },
    });

    if (!store) {
      throw new Error('Store not found');
    }

    const currencyUtils = await getCurrencyUtils(_currencyUtils);

    const thresholdDate = addDays(
      new Date(event.arguments.date),
      parseInt(store?.conversionThreshold) * -1
    );

    return await getStatisticForDay(
      {
        statisticDate: date,
        thresholdDate,
        storeId: store.id,
        newAdSetId: newAdSet?.id,
        returningAdSetId: returningAdSet?.id,
      },
      prisma,
      currencyUtils
    );
  } catch (err) {
    console.log('Failed to fetch commercial statistics: ', err.message);
    callback(err, event);
  }
};
