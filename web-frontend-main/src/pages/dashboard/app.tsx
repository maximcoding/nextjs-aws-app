import { useEffect, useState, ReactElement, useCallback } from 'react';
import Head from 'next/head';
import { useTheme, styled } from '@mui/material/styles';
import {
  Container,
  Grid,
  Card,
  CardHeader,
  Typography,
  Button,
  Tabs,
  Tab,
  Box,
  TextField,
  InputAdornment,
  Divider,
  Avatar,
  Chip,
} from '@mui/material';
import Iconify from 'src/components/iconify';
import Chart, { useChart } from 'src/components/chart';
import { AssetResponse, contentfulClient } from 'src/contentful';
import { DashboardPageContent } from '@/src/types/content/dashboard-page.content';
import useStoreStatistics, { CustomerSummary } from '@/src/hooks/useStoreStatistics.hook';
import { useSettingsContext } from '@/src/components/settings';
import { SkeletonMap } from '@/src/components/skeleton';
import { PATH_AUTH, PATH_DASHBOARD } from '@/src/routes/paths';
import LoadingScreen from '@/src/components/loading-screen';
import useHasMounted from '@/src/hooks/useHasMounted';
import { useRouter } from 'next/router';
import { useAuthContext } from '@/src/hooks/useAuthContext.hook';
import { useUserProfileContext } from '@/src/hooks/useUserProfileContext.hook';
import { useStatistics } from '@/src/hooks/useStatistics.hook';
import {
  AppWelcome,
  AppFeatured,
  AppTopAuthors,
  AppTopRelated,
  AppAreaInstalled,
  AppWidgetSummary,
} from '../../sections/@dashboard/general/app';
import { _appFeatured, _appAuthors, _appRelated } from '../../_mock/arrays';
import DashboardLayout from '../../layouts/dashboard';
import StoresFilters from '@/src/sections/@dashboard/general/app/StoresFilters';

GeneralAppPage.getLayout = (page: ReactElement) => (
  <DashboardLayout pageName="Store Overview">{page}</DashboardLayout>
);

const CHART_HEIGHT = 400;
const LEGEND_HEIGHT = 72;
const StyledChart = styled('div')(({ theme }) => ({
  height: CHART_HEIGHT,
  marginTop: theme.spacing(5),
  '& .apexcharts-canvas svg': {
    height: CHART_HEIGHT,
  },
  '& .apexcharts-canvas svg,.apexcharts-canvas foreignObject': {
    overflow: 'visible',
  },
  '& .apexcharts-legend': {
    height: LEGEND_HEIGHT,
    alignContent: 'center',
    position: 'relative !important' as 'relative',
    borderTop: `solid 1px ${theme.palette.divider}`,
    top: `calc(${CHART_HEIGHT - LEGEND_HEIGHT}px) !important`,
  },
}));

type DashboardStaticProps = {
  content: DashboardPageContent;
};

interface InitialCustomerState extends CustomerSummary {
  isLoaded: boolean;
}

const INITIAL_NEW_CUSTOMERS_STATE: InitialCustomerState = {
  adViews: [],
  adViewsChange: 0,
  adViewsTotal: 0,
  conversions: [],
  conversionsChange: 0,
  conversionsTotal: 0,
  customerBase: [],
  customerBaseChange: 0,
  customerBaseTotal: 0,
  revenueChange: 0,
  revenues: [],
  revenuesTotal: 0,
  isLoaded: false,
};
const INITIAL_RETURNING_CUSTOMERS_STATE: InitialCustomerState = {
  adViews: [],
  adViewsChange: 0,
  adViewsTotal: 0,
  conversions: [],
  conversionsChange: 0,
  conversionsTotal: 0,
  customerBase: [],
  customerBaseChange: 0,
  customerBaseTotal: 0,
  revenueChange: 0,
  revenues: [],
  revenuesTotal: 0,
  isLoaded: false,
};

export async function getStaticProps() {
  // last
  const content = await contentfulClient.getEntry('4MSGog1ieLXUcwOREQtGYf');
  return {
    props: { content },
  };
}

export default function GeneralAppPage({ content }: DashboardStaticProps) {
  const { user } = useAuthContext();
  const { push } = useRouter();
  const hasMounted = useHasMounted();
  const theme = useTheme();
  const { themeStretch } = useSettingsContext();
  const {
    fetchUserProfile,
    fetchCampaignsByGroupId,
    fetchStoresByGroupId,
    stores,
    setSelectedStore,
    isUserProfileLoaded,
    userProfile,
    isCampaignsLoaded,
    isStoresLoaded,
    selectedGroup,
    selectedStore,
  } = useUserProfileContext();

  const {
    fetchCampaignStatisticByGroupId,
    isStatisticsLoaded,
    statisticsFilter,
    setStatisticsFilter,
    filterOptions,
  } = useStatistics();

  const { storeStatistics } = useStoreStatistics({
    filter: statisticsFilter,
    storeId: selectedStore?.id || '',
  });

  const [asset, setAsset] = useState<AssetResponse | undefined>();
  const [newCustomers, setNewCustomers] = useState(INITIAL_NEW_CUSTOMERS_STATE);
  const [returningCustomers, setReturningCustomers] = useState(INITIAL_RETURNING_CUSTOMERS_STATE);
  const [platforms, setPlatforms] = useState({
    series: [] as number[],
    labels: [] as string[],
    isLoaded: false,
  });
  const [genders, setGenders] = useState({
    series: [] as number[],
    labels: [] as string[],
    isLoaded: false,
  });
  const [ages, setAges] = useState({
    series: [] as number[],
    labels: [] as string[],
    isLoaded: false,
  });

  const updateNewCustomers = useCallback(() => {
    if (!isStatisticsLoaded) {
      return;
    }
    if (newCustomers.isLoaded) {
      return;
    }
    setNewCustomers((prevState) => ({
      ...prevState,
      ...storeStatistics?.newCustomers,
      isLoaded: true,
    }));
  }, [isStatisticsLoaded, newCustomers.isLoaded, storeStatistics?.newCustomers]);

  const updateReturningCustomers = useCallback(() => {
    if (!isStatisticsLoaded) {
      return;
    }
    if (returningCustomers.isLoaded) {
      return;
    }
    setReturningCustomers((prevState) => ({
      ...prevState,
      ...storeStatistics?.returningCustomers,
      isLoaded: true,
    }));
  }, [isStatisticsLoaded, returningCustomers.isLoaded, storeStatistics?.returningCustomers]);

  const updatePlatforms = useCallback(() => {
    const platformSeries = storeStatistics?.platforms.map((item) => item.value);
    const platformLabels = storeStatistics?.platforms.map((item) => item.label);
    setPlatforms((prevState: any) => ({
      ...prevState,
      series: platformSeries || [50, 50],
      labels: platformLabels,
      isLoaded: true,
    }));
  }, [storeStatistics?.platforms]);

  const updateGenders = useCallback(() => {
    const genderSeries = storeStatistics?.genders.map((item) => item.value);
    const genderLabels = storeStatistics?.genders.map((item) => item.label);
    setGenders((prevState: any) => ({
      ...prevState,
      series: genderSeries || [50, 50],
      labels: genderLabels,
      isLoaded: true,
    }));
  }, [storeStatistics?.genders]);

  const updateAges = useCallback(() => {
    const agesSeries = storeStatistics?.age.map((item) => item.value);
    const agesLabels = storeStatistics?.age.map((item) => item.label);
    setAges((prevState: any) => ({
      ...prevState,
      labels: agesLabels,
      series: agesSeries || [50, 50],
      isLoaded: true,
    }));
  }, [storeStatistics?.age]);

  const assetId: any = content?.fields?.welcomeMedia?.sys?.id;

  useEffect(() => {
    if (isCampaignsLoaded || !selectedGroup) {
      return;
    }
    fetchCampaignsByGroupId(selectedGroup.id);
  }, [selectedGroup, isCampaignsLoaded, fetchCampaignsByGroupId]);

  useEffect(() => {
    if (isStoresLoaded || !selectedGroup) {
      return;
    }
    fetchStoresByGroupId(selectedGroup.id);
  }, [selectedGroup, isStoresLoaded, fetchStoresByGroupId]);

  useEffect(() => {
    if (isStatisticsLoaded || !selectedGroup) {
      return;
    }
    fetchCampaignStatisticByGroupId(selectedGroup.id);
  }, [selectedGroup, isStatisticsLoaded, fetchCampaignStatisticByGroupId]);

  useEffect(() => {
    const fetchAsset = async () => {
      const assetResponse = await contentfulClient.getAsset(assetId);
      if (assetResponse) {
        setAsset(assetResponse);
      }
    };
    fetchAsset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    updateNewCustomers();
  }, [updateNewCustomers]);
  useEffect(() => {
    updateReturningCustomers();
  }, [updateReturningCustomers]);
  useEffect(() => {
    updatePlatforms();
  }, [updatePlatforms]);
  useEffect(() => {
    updateAges();
  }, [updateAges]);
  useEffect(() => {
    updateGenders();
  }, [updateGenders]);

  if (!hasMounted) {
    return <LoadingScreen />;
  }

  if (!isUserProfileLoaded) {
    return <SkeletonMap />;
  }
  return (
    <>
      <Head>
        <title>{content?.fields?.pageTitle}</title>
      </Head>
      <Container maxWidth={themeStretch ? false : 'xl'}>
        <Grid container spacing={3}>
          {isUserProfileLoaded && (
            <>
              <Grid item xs={12} md={8}>
                <AppWelcome
                  title={`${content?.fields?.welcomeHeading}${user?.displayName}`}
                  description={content?.fields?.welcomeDescription}
                  img={
                    <Box component="img" sx={{ height: '325px' }} src={asset?.fields?.file?.url} />
                  }
                  action={<Button variant="contained">{content?.fields?.welcomeButtonText}</Button>}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <AppFeatured list={_appFeatured} sx={{ height: '100%' }} />
              </Grid>
            </>
          )}
          <StoresFilters />

          <Grid item xs={12} md={12}>
            <Typography component="h5" variant="h5">
              {content?.fields?.socialsTrafficHeading}
            </Typography>
          </Grid>
          <Grid item xs={12} md={4}>
            <AppWidgetSummary
              title={content?.fields?.socialTrafficHeadingOne}
              percent={storeStatistics?.reactionsChange}
              total={storeStatistics?.reactionsTotal}
              chart={{
                colors: [theme.palette.primary.main],
                series: [5, 18, 12, 51, 68, 11, 39, 37, 27, 20],
              }}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <AppWidgetSummary
              title={content?.fields?.socialTrafficHeadingTwo}
              percent={storeStatistics?.reachChange}
              total={storeStatistics?.reachesTotal}
              chart={{
                colors: [theme.palette.primary.main],
                series: [20, 41, 63, 33, 28, 35, 50, 46, 11, 26],
              }}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <AppWidgetSummary
              title={content?.fields?.socialTrafficHeadingThree}
              percent={storeStatistics?.adViewsChange}
              total={storeStatistics?.adViewsTotal}
              chart={{
                colors: [theme.palette.primary.main],
                series: [8, 9, 31, 8, 16, 37, 8, 33, 46, 31],
              }}
            />
          </Grid>
          <Grid item xs={12} md={12} lg={12}>
            <SocialTrafficChart
              data={storeStatistics}
              isLoaded={isStatisticsLoaded}
              statisticsFilter={statisticsFilter}
            />
          </Grid>
          {/* <Grid item xs={12} md={6} lg={4}>
            <AppTopAuthors
              title={content?.fields?.socialTrafficRunningPost}
              list={_appAuthors}
              sx={{ height: '100%' }}
            />
          </Grid> */}
          <PieChartGrid
            isLoaded={isStatisticsLoaded}
            data={platforms}
            theme={theme}
            title={content?.fields?.socialTrafficChartOneHeading}
          />
          <PieChartGrid
            isLoaded={isStatisticsLoaded}
            data={genders}
            theme={theme}
            title={content?.fields?.socialTrafficChartTwoHeading}
          />
          <PieChartGrid
            isLoaded={isStatisticsLoaded}
            data={ages}
            theme={theme}
            title={content?.fields?.socialTrafficChartThreeHeading}
          />

          <CustomersStatisticsGrid
            customersHeading={content?.fields?.newCustomerHeading}
            customerCardOneHeading={content?.fields?.returningCustomerCardOneHeading}
            customerCardTwoHeading={content?.fields?.returningCustomerCardTwoHeading}
            customerCardThreeHeading={content?.fields?.returningCustomerCardThreeHeading}
            customerCarFourHeading={content?.fields?.returningCustomerCardFourHeading}
            customerConversionHeading={content?.fields?.returningCustomerConversionHeading}
            content={content}
            theme={theme}
            customers={newCustomers}
            isManuallyConnected={selectedStore?.isManuallyConnected}
            statisticsFilter={statisticsFilter}
          />
          <CustomersStatisticsGrid
            customersHeading={content?.fields?.returningCustomerHeading}
            customerCardOneHeading={content?.fields?.newCustomerCardOneHeading}
            customerCardTwoHeading={content?.fields?.newCustomerCardTwoHeading}
            customerCardThreeHeading={content?.fields?.newCustomerCardThreeHeading}
            customerCarFourHeading={content?.fields?.newCustomerCardFourHeading}
            customerConversionHeading={content?.fields?.newCustomerConversionHeading}
            content={content}
            theme={theme}
            customers={returningCustomers}
            isManuallyConnected={selectedStore?.isManuallyConnected}
            statisticsFilter={statisticsFilter}
          />
        </Grid>
      </Container>
    </>
  );
}

export const SocialTrafficChart = (props: any) => {
  const { data, isLoaded, statisticsFilter } = props;
  const [seriesData, setSeriesData] = useState('Reactions');

  function handleChartHeading(heading: string) {
    setSeriesData(heading);
  }

  return (
    <AppAreaInstalled
      handleHeading={handleChartHeading}
      title={seriesData}
      subheader={`Form last ${statisticsFilter}`}
      chart={{
        series: [
          {
            year: 'Reactions',
            data: [
              {
                name: 'Reactions',
                data: isLoaded && data ? data.reactions : [],
              },
            ],
          },
          {
            year: 'Reach',
            data: [
              {
                name: 'Reach',
                data: isLoaded && data ? data.reaches : 0,
              },
            ],
          },
          {
            year: 'Ad views',
            data: [
              {
                name: 'Ad views',
                data: isLoaded && data ? data.adViews : 0,
              },
            ],
          },
        ],
      }}
    />
  );
};

export const PieChartGrid = (props: any) => {
  const { data, theme, title, isLoaded } = props;
  const chartOptions = useChart({
    labels: data.labels || [],
    chart: {
      sparkline: {
        enabled: true,
      },
    },
    stroke: {
      colors: [theme.palette.background.paper],
    },
    legend: {
      floating: true,
      horizontalAlign: 'center',
    },
    dataLabels: {
      enabled: true,
      dropShadow: { enabled: false },
    },
    plotOptions: {
      pie: { donut: { labels: { show: false } } },
    },
  });
  return (
    <Grid item xs={12} sm={4} md={4} lg={4}>
      <Card>
        <CardHeader title={title} />
        <StyledChart dir="ltr">
          <Chart type="pie" series={data ? data.series : []} options={chartOptions} height={280} />
        </StyledChart>
      </Card>
    </Grid>
  );
};

export const CustomersStatisticsGrid = (props: any) => {
  const {
    isManuallyConnected,
    content,
    customers,
    theme,
    customersHeading,
    customerCardOneHeading,
    customerCardTwoHeading,
    customerCardThreeHeading,
    customerCarFourHeading,
    customerConversionHeading,
    statisticsFilter,
  } = props;

  const [customersSetSeriesData, setCustomersSetSeriesData] = useState('Revenue');

  function handleCustomersChartHeading(heading: string) {
    setCustomersSetSeriesData(heading);
  }

  return (
    <>
      <Grid item xs={12} md={12}>
        <Typography component="h5" variant="h5">
          {customersHeading}
        </Typography>
      </Grid>
      {isManuallyConnected ? (
        <></>
      ) : (
        <>
          <Grid item xs={12} md={3}>
            <AppWidgetSummary
              title={customerCardOneHeading}
              percent={customers?.revenueChange}
              total={customers?.revenuesTotal}
              chart={{
                colors: [theme.palette.primary.main],
                series: [5, 18, 12, 51, 68, 11, 39, 37, 27, 20],
              }}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <AppWidgetSummary
              title={customerCardTwoHeading}
              percent={customers?.conversionsChange}
              total={customers?.conversionsTotal}
              chart={{
                colors: [theme.palette.primary.main],
                series: [5, 18, 12, 51, 68, 11, 39, 37, 27, 20],
              }}
            />
          </Grid>
        </>
      )}
      <Grid item xs={12} md={isManuallyConnected ? 6 : 3}>
        <AppWidgetSummary
          title={customerCardThreeHeading}
          percent={customers?.adViewsChange}
          total={customers?.adViewsTotal}
          chart={{
            colors: [theme.palette.primary.main],
            series: [5, 18, 12, 51, 68, 11, 39, 37, 27, 20],
          }}
        />
      </Grid>
      <Grid item xs={12} md={isManuallyConnected ? 6 : 3}>
        <AppWidgetSummary
          title={customerCarFourHeading}
          percent={customers?.customerBaseChange}
          total={customers?.customerBaseTotal}
          chart={{
            colors: [theme.palette.primary.main],
            series: [5, 18, 12, 51, 68, 11, 39, 37, 27, 20],
          }}
        />
      </Grid>
      <Grid item xs={12} md={12} lg={12}>
        <AppAreaInstalled
          handleHeading={handleCustomersChartHeading}
          title={customersSetSeriesData}
          subheader={`From Last ${statisticsFilter} days`}
          chart={{
            categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'],
            series: isManuallyConnected
              ? [
                  {
                    year: 'Add Views',
                    data: [{ name: 'Asia', data: customers?.adViews }],
                  },
                  {
                    year: 'Customer Base',
                    data: [{ name: 'Asia', data: customers?.customerBase }],
                  },
                ]
              : [
                  {
                    year: 'Revenue',
                    data: [{ name: 'Asia', data: customers?.revenues }],
                  },
                  {
                    year: 'Conversions',
                    data: [{ name: 'Asia', data: customers?.conversions }],
                  },
                  {
                    year: 'Add Views',
                    data: [{ name: 'Asia', data: customers?.adViews }],
                  },
                  {
                    year: 'Customer Base',
                    data: [{ name: 'Asia', data: customers?.customerBase }],
                  },
                ],
          }}
        />
      </Grid>
      {/* <Grid item xs={12} md={6} lg={4}>
        <AppTopRelated
          title={customerConversionHeading}
          list={_appRelated}
          sx={{ height: '100%' }}
          href="/dashboard/conversions"
        />
      </Grid> */}
    </>
  );
};
