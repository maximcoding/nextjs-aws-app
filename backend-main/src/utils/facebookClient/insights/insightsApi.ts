import { format } from 'date-fns';
import { HttpClient } from '@utils/http-client';
import { FacebookClientParams } from '../types';
import {
  GetAdSetInsightAgeAndGenderResponse,
  GetAdSetInsightParams,
  GetAdSetInsightPlatformResponse,
  GetAdSetSummaryParams,
  GetAdSetSummaryResponse,
  InsightsBreakdowns,
} from './insightsTypes';

export default (
  params: FacebookClientParams,
  httpClient: HttpClient,
  checkParams: () => boolean
) => {
  async function getAdSetInsight<T = InsightsBreakdowns>({
    adSetId,
    date,
    breakBy,
  }: GetAdSetInsightParams<T>) {
    if (!adSetId || !date || !checkParams()) {
      throw new Error(
        'Missing parameters for getAdSetInsight method of FacebookClient'
      );
    }

    // which fields we need
    const fields = ['impressions', 'reach', 'spend', 'actions'];

    // how they should be grouped
    const breakdowns =
      breakBy === InsightsBreakdowns.ageAndGender
        ? ['gender', 'age']
        : ['publisher_platform'];

    // timerange
    const dateString = format(date, 'yyyy-MM-dd');
    const timerange = encodeURI(
      `{'since':'${dateString}','until':'${dateString}'}`
    );

    return httpClient.get<
      T extends InsightsBreakdowns.ageAndGender
        ? GetAdSetInsightAgeAndGenderResponse
        : GetAdSetInsightPlatformResponse
    >(
      `https://graph.facebook.com/${
        params.apiVersion
      }/${adSetId}/insights?access_token=${
        params.marketingApiToken
      }&fields=${fields.join(',')}&breakdowns=${breakdowns.join(
        ','
      )}&time_range=${timerange}`
    );
  }

  const getAdSetSummary = async ({
    adSetId,
    startDate,
    endDate,
  }: GetAdSetSummaryParams) => {
    if (!adSetId || !startDate || !endDate || !checkParams()) {
      throw new Error(
        'Missing parameters for getAdSetInsight method of FacebookClient'
      );
    }

    // which fields we need
    const fields = ['impressions', 'reach', 'actions'];

    // timerange
    const startDateString = format(startDate, 'yyyy-MM-dd');
    const endDateString = format(endDate, 'yyyy-MM-dd');

    const timerange = encodeURI(
      `{'since':'${startDateString}','until':'${endDateString}'}`
    );

    return httpClient.get<GetAdSetSummaryResponse>(
      `https://graph.facebook.com/${
        params.apiVersion
      }/${adSetId}/insights?access_token=${
        params.marketingApiToken
      }&fields=${fields.join(',')}&time_range=${timerange}`
    );
  };

  return {
    getAdSetInsight,
    getAdSetSummary,
  };
};
