import { useState, ReactElement, useMemo, useEffect, SyntheticEvent } from 'react';
import Head from 'next/head';
import { useTheme } from '@mui/material/styles';
import { Container, Grid, Box, Card, Badge } from '@mui/material';
import Tab from '@mui/material/Tab';
import TabContext from '@mui/lab/TabContext';
import TabList from '@mui/lab/TabList';
import TabPanel from '@mui/lab/TabPanel';
import CampaignsDataGrid from '@/src/sections/@dashboard/campaigns/CampaignsDataGrid';
import { AppWelcome } from '@/src/sections/@dashboard/general/app';
import { contentfulClient } from '@/src/contentful';
import useCampaignsStatistics from '@/src/hooks/useCampaignsStatistics.hook';
import { useUserProfileContext } from '@/src/hooks/useUserProfileContext.hook';
import { useStatistics } from '@/src/hooks/useStatistics.hook';
import DashboardLayout from '../../layouts/dashboard';
import { useSettingsContext } from '../../components/settings';
import StoresFilters from '@/src/sections/@dashboard/general/app/StoresFilters';
import { PATH_DASHBOARD } from '@/src/routes/paths';
import { useRouter } from 'next/router';

Campaigns.getLayout = (page: ReactElement) => (
  <DashboardLayout pageName="Campaigns">{page}</DashboardLayout>
);

export const getStaticProps = async () => {
  const content = await contentfulClient.getEntry('1h6mQlCMQYBZKPWkbnHAQU');
  return { props: { content } };
};

export default function Campaigns({ content }: any) {
  const { push } = useRouter();

  const { themeStretch } = useSettingsContext();

  const [value, setValue] = useState<any>('all');

  const handleChange = (event: SyntheticEvent, newValue: string) => {
    setValue(newValue);
  };

  const gridActionButton = {
    onClickCallback: () => push(PATH_DASHBOARD.createCampaign.loginSocial),
    title: content?.fields?.newCampaignButtonText,
  };

  const {
    stores,
    selectedStore,
    isCampaignsLoaded,
    fetchCampaignsByGroupId,
    setIsCampaignsLoaded,
    selectedGroup,
    fetchUserProfile,
    isUserProfileLoaded,
    fetchStoresByGroupId,
    isStoresLoaded,
    setSelectedStore,
  } = useUserProfileContext();

  const theme = useTheme();

  useEffect(() => {
    if (isCampaignsLoaded || !selectedGroup) {
      return;
    }
    fetchCampaignsByGroupId(selectedGroup.id);
  }, [selectedGroup, isCampaignsLoaded, fetchCampaignsByGroupId]);

  useEffect(() => {
    if (isUserProfileLoaded) {
      return;
    }
    fetchUserProfile();
  }, [isUserProfileLoaded, fetchUserProfile]);

  useEffect(() => {
    if (isStoresLoaded || !selectedGroup) {
      return;
    }
    fetchStoresByGroupId(selectedGroup.id);
  }, [selectedGroup, isStoresLoaded, fetchStoresByGroupId]);

  const { statisticsFilter, setStatisticsFilter, filterOptions } = useStatistics();
  const { campaignsWithStatistics } = useCampaignsStatistics();
  const activeCampaigns = useMemo(
    () => campaignsWithStatistics.filter((campaign) => campaign.status === 'active'),
    [campaignsWithStatistics]
  );
  const pausedCampaigns = useMemo(
    () => campaignsWithStatistics.filter((campaign) => campaign.status === 'paused'),
    [campaignsWithStatistics]
  );
  const processingCampaigns = useMemo(
    () => campaignsWithStatistics.filter((campaign) => campaign.status === 'processing'),
    [campaignsWithStatistics]
  );

  return (
    <>
      <Head>
        <title>{content?.fields?.pageTitle}</title>
      </Head>

      <Container maxWidth={themeStretch ? false : 'xl'}>
        <Grid container spacing={3}>
          <Grid item xs={12} lg={12}>
            <AppWelcome
              sx={{ p: 5 }}
              title={content?.fields?.welcomeHeading}
              description={content?.fields?.welcomeDescription}
            />
          </Grid>
          <StoresFilters />

          <Grid item xs={12} lg={12}>
            <TabContext value={value}>
              <Card sx={{ p: 2 }}>
                <TabList onChange={handleChange} aria-label="lab API tabs example">
                  <Tab
                    label={'All'}
                    value="all"
                    icon={
                      <Badge
                        sx={{
                          color: 'primary.main',
                          bgcolor: 'primary.lighter',
                          px: 1,
                          borderRadius: '5px',
                        }}
                      >
                        {activeCampaigns?.length}
                      </Badge>
                    }
                  />
                  <Tab
                    label={content?.fields?.tabOneText}
                    value="running"
                    icon={
                      <Badge
                        sx={{
                          color: 'primary.main',
                          bgcolor: 'primary.lighter',
                          px: 1,
                          borderRadius: '5px',
                        }}
                      >
                        {activeCampaigns?.length}
                      </Badge>
                    }
                  />
                  <Tab
                    label={content?.fields?.tabTwoText}
                    value="paused"
                    icon={
                      <Badge
                        sx={{
                          color: 'error.main',
                          bgcolor: 'error.lighter',
                          px: 1,
                          borderRadius: '5px',
                        }}
                      >
                        {pausedCampaigns?.length}
                      </Badge>
                    }
                  />
                </TabList>

                <TabPanel value="all" sx={{ p: 0 }}>
                  <Box sx={{ height: 520 }}>
                    <CampaignsDataGrid
                      isLoading={!isCampaignsLoaded}
                      campaigns={campaignsWithStatistics}
                      campaign={content}
                      options={filterOptions}
                      onChangeStatisticsFilter={setStatisticsFilter}
                      value={statisticsFilter}
                      hideRevenue={selectedStore?.isManuallyConnected}
                      actionButton={gridActionButton}
                    />
                  </Box>
                </TabPanel>
                <TabPanel value="running" sx={{ p: 0 }}>
                  <Box sx={{ height: 520 }}>
                    <CampaignsDataGrid
                      isLoading={!isCampaignsLoaded}
                      campaigns={activeCampaigns}
                      campaign={content}
                      options={filterOptions}
                      onChangeStatisticsFilter={setStatisticsFilter}
                      value={statisticsFilter}
                      hideRevenue={selectedStore?.isManuallyConnected}
                      actionButton={gridActionButton}
                    />
                  </Box>
                </TabPanel>
                <TabPanel value="paused" sx={{ p: 0 }}>
                  <Box sx={{ height: 520 }}>
                    <CampaignsDataGrid
                      isLoading={!isCampaignsLoaded}
                      campaigns={pausedCampaigns}
                      campaign={content}
                      options={filterOptions}
                      onChangeStatisticsFilter={setStatisticsFilter}
                      value={statisticsFilter}
                      hideRevenue={selectedStore?.isManuallyConnected}
                      actionButton={gridActionButton}
                    />
                  </Box>
                </TabPanel>
              </Card>
            </TabContext>
          </Grid>
        </Grid>
      </Container>
    </>
  );
}
