// next
import { ReactElement, SyntheticEvent, useState } from 'react';
import Head from 'next/head';
// @mui
import { useTheme } from '@mui/material/styles';
import { Container, Grid, Box, Card, Badge, Divider, Stack } from '@mui/material';
import Tab from '@mui/material/Tab';
import TabContext from '@mui/lab/TabContext';
import TabList from '@mui/lab/TabList';
import TabPanel from '@mui/lab/TabPanel';
import { AppWelcome } from 'src/sections/@dashboard/general/app';
import Scrollbar from 'src/components/scrollbar';
import InvoiceAnalytic from 'src/sections/@dashboard/invoice/InvoiceAnalytic';
import DataGridBasic from 'src/sections/_examples/mui/data-grid/DataGridBasic';

import { contentfulClient, EntryResponse } from 'src/contentful';
import DashboardLayout from '../../layouts/dashboard';
import {} from '../../_mock/arrays';
import { useSettingsContext } from '../../components/settings';

NewConversions.getLayout = (page: ReactElement) => (
  <DashboardLayout pageName="Store Overview">{page}</DashboardLayout>
);

type NewConversionsProps = {
  content: EntryResponse;
};

export const getStaticProps: () => Promise<{
  props: { content: EntryResponse | null };
}> = async () => {
  const content = await contentfulClient.getEntry('4Qvb8JkrYm0gjJJ2wSDs8M');
  return { props: { content } };
};

export default function NewConversions({ content }: NewConversionsProps) {
  const { themeStretch } = useSettingsContext();
  const theme = useTheme();
  const [value, setValue] = useState('all');

  const handleChange = (event: SyntheticEvent, newValue: string) => {
    setValue(newValue);
  };

  return (
    <>
      <Head>
        <title>{content?.fields.pageTitle}</title>
      </Head>

      <Container maxWidth={themeStretch ? false : 'xl'}>
        <Grid container spacing={3}>
          <Grid item xs={12} lg={12}>
            <AppWelcome
              sx={{ p: 5 }}
              title={content?.fields.welcomeHeading}
              description={content?.fields.welcomeDescription}
            />
          </Grid>

          <Grid item xs={12} lg={12}>
            <Card sx={{ mb: 5 }}>
              <Scrollbar>
                <Stack
                  direction="row"
                  divider={
                    <Divider orientation="vertical" flexItem sx={{ borderStyle: 'dashed' }} />
                  }
                  sx={{ py: 2 }}
                >
                  <InvoiceAnalytic
                    title={content?.fields?.analyticHeadingOne}
                    total={29}
                    percent={75}
                    price={6000}
                    icon={content?.fields?.analyticHeadingOneIcon}
                    color={theme.palette.info.main}
                  />
                  <InvoiceAnalytic
                    title={content?.fields?.analyticHeadingTwo}
                    total={29}
                    percent={20}
                    price={69000}
                    icon={content?.fields?.analyticHeadingTwoIcon}
                    color={theme.palette.success.main}
                  />
                  <InvoiceAnalytic
                    title={content?.fields?.analyticHeadingThree}
                    total={29}
                    percent={26}
                    price={69000}
                    icon={content?.fields?.analyticHeadingThreeIcon}
                    color={theme.palette.warning.main}
                  />
                </Stack>
              </Scrollbar>
            </Card>
          </Grid>
          <Grid item xs={12} lg={12}>
            <TabContext value={value}>
              <Card sx={{ p: 2 }}>
                <TabList onChange={handleChange} aria-label="lab API tabs example">
                  <Tab
                    label={content?.fields?.tabOneHeading}
                    value="all"
                    icon={
                      <Badge
                        sx={{
                          color: 'info.dark',
                          bgcolor: 'primary.lighter',
                          px: 1,
                          borderRadius: '5px',
                        }}
                      >
                        24
                      </Badge>
                    }
                  />
                  <Tab
                    label={content?.fields?.tabTwoHeading}
                    value="returningCustomers"
                    icon={
                      <Badge
                        sx={{
                          color: 'error.main',
                          bgcolor: 'error.lighter',
                          px: 1,
                          borderRadius: '5px',
                        }}
                      >
                        1
                      </Badge>
                    }
                  />
                  <Tab
                    label={content?.fields?.tabThreeHeading}
                    value="newCustomers"
                    icon={
                      <Badge
                        sx={{
                          color: 'error.main',
                          bgcolor: 'error.lighter',
                          px: 1,
                          borderRadius: '5px',
                        }}
                      >
                        1
                      </Badge>
                    }
                  />
                </TabList>

                <TabPanel value="all" sx={{ p: 0 }}>
                  <Box sx={{ height: 520 }}>
                    <DataGridBasic
                      data={[
                        {
                          id: '1',
                          customer: {
                            avatar:
                              'https://api-dev-minimal-v4.vercel.app/assets/images/avatars/avatar_1.jpg',
                            contact: 'test@test.com',
                          },
                          purchaseType: 'in-store',
                          purchaseTime: '07 Aug 2022 ',
                          lastVisit: '11 Feb 2022',
                          daysSince: 23,
                          storeVisits: 1,
                          spent: 1000,
                          adViews: 3,
                        },
                        {
                          id: '2',
                          customer: {
                            avatar:
                              'https://api-dev-minimal-v4.vercel.app/assets/images/avatars/avatar_2.jpg',
                            contact: '(786) 548 3502',
                          },
                          purchaseType: 'delivery',
                          purchaseTime: '07 Aug 2022 ',
                          lastVisit: '11 Feb 2022',
                          daysSince: 23,
                          storeVisits: 1,
                          spent: 100,
                          adViews: 3,
                        },
                        {
                          id: '3',
                          customer: {
                            avatar:
                              'https://api-dev-minimal-v4.vercel.app/assets/images/avatars/avatar_3.jpg',
                            contact: '(786) 548 3502',
                          },
                          purchaseType: 'delivery',
                          purchaseTime: '07 Aug 2022 ',
                          lastVisit: '11 Feb 2022',
                          daysSince: 23,
                          storeVisits: 1,
                          spent: 100,
                          adViews: 3,
                        },
                        {
                          id: '4',
                          customer: {
                            avatar:
                              'https://api-dev-minimal-v4.vercel.app/assets/images/avatars/avatar_4.jpg',
                            contact: '(786) 548 3502',
                          },
                          purchaseType: 'delivery',
                          purchaseTime: '07 Aug 2022 ',
                          lastVisit: '11 Feb 2022',
                          daysSince: 23,
                          storeVisits: 1,
                          spent: 100,
                          adViews: 3,
                        },
                        {
                          id: '5',
                          customer: {
                            avatar:
                              'https://api-dev-minimal-v4.vercel.app/assets/images/avatars/avatar_5.jpg',
                            contact: '(786) 548 3502',
                          },
                          purchaseType: 'delivery',
                          purchaseTime: '07 Aug 2022 ',
                          lastVisit: '11 Feb 2022',
                          daysSince: 23,
                          storeVisits: 1,
                          spent: 100,
                          adViews: 3,
                        },
                        {
                          id: '6',
                          customer: {
                            avatar:
                              'https://api-dev-minimal-v4.vercel.app/assets/images/avatars/avatar_6.jpg',
                            contact: '(786) 548 3502',
                          },
                          purchaseType: 'delivery',
                          purchaseTime: '07 Aug 2022 ',
                          lastVisit: '11 Feb 2022',
                          daysSince: 23,
                          storeVisits: 1,
                          spent: 100,
                          adViews: 3,
                        },
                      ]}
                    />
                  </Box>
                </TabPanel>
                <TabPanel value="returningCustomers" sx={{ p: 0 }}>
                  <Box sx={{ height: 520 }}>
                    <DataGridBasic
                      data={[
                        {
                          id: '1',
                          customer: {
                            avatar:
                              'https://api-dev-minimal-v4.vercel.app/assets/images/avatars/avatar_1.jpg',
                            contact: 'test@test.com',
                          },
                          purchaseType: 'in-store',
                          purchaseTime: '07 Aug 2022 ',
                          lastVisit: '11 Feb 2022',
                          daysSince: 23,
                          storeVisits: 1,
                          spent: 1000,
                          adViews: 3,
                        },
                        {
                          id: '2',
                          customer: {
                            avatar:
                              'https://api-dev-minimal-v4.vercel.app/assets/images/avatars/avatar_2.jpg',
                            contact: '(786) 148 3502',
                          },
                          purchaseType: 'delivery',
                          purchaseTime: '07 Aug 2022 ',
                          lastVisit: '11 Feb 2022',
                          daysSince: 23,
                          storeVisits: 133,
                          spent: 100,
                          adViews: 3,
                        },
                        {
                          id: '3',
                          customer: {
                            avatar:
                              'https://api-dev-minimal-v4.vercel.app/assets/images/avatars/avatar_3.jpg',
                            contact: '(786) 248 3502',
                          },
                          purchaseType: 'delivery',
                          purchaseTime: '07 Aug 2022 ',
                          lastVisit: '11 Feb 2022',
                          daysSince: 23,
                          storeVisits: 19,
                          spent: 100,
                          adViews: 3,
                        },
                        {
                          id: '4',
                          customer: {
                            avatar:
                              'https://api-dev-minimal-v4.vercel.app/assets/images/avatars/avatar_4.jpg',
                            contact: '(786) 348 3502',
                          },
                          purchaseType: 'delivery',
                          purchaseTime: '07 Aug 2022 ',
                          lastVisit: '11 Feb 2022',
                          daysSince: 23,
                          storeVisits: 12,
                          spent: 100,
                          adViews: 3,
                        },
                        {
                          id: '5',
                          customer: {
                            avatar:
                              'https://api-dev-minimal-v4.vercel.app/assets/images/avatars/avatar_5.jpg',
                            contact: 'test@amdin.com',
                          },
                          purchaseType: 'delivery',
                          purchaseTime: '07 Aug 2022 ',
                          lastVisit: '11 Feb 2022',
                          daysSince: 23,
                          storeVisits: 31,
                          spent: 100,
                          adViews: 3,
                        },
                        {
                          id: '6',
                          customer: {
                            avatar:
                              'https://api-dev-minimal-v4.vercel.app/assets/images/avatars/avatar_6.jpg',
                            contact: '(786) 648 3502',
                          },
                          purchaseType: 'delivery',
                          purchaseTime: '07 Aug 2022 ',
                          lastVisit: '11 Feb 2022',
                          daysSince: 23,
                          storeVisits: 13,
                          spent: 100,
                          adViews: 3,
                        },
                      ]}
                    />
                  </Box>
                </TabPanel>
                <TabPanel value="newCustomers" sx={{ p: 0 }}>
                  <Box sx={{ height: 520 }}>
                    {' '}
                    <DataGridBasic
                      data={[
                        {
                          id: '1',
                          customer: {
                            avatar:
                              'https://api-dev-minimal-v4.vercel.app/assets/images/avatars/avatar_1.jpg',
                            contact: 'test@test.com',
                          },
                          purchaseType: 'in-store',
                          purchaseTime: '07 Aug 2022 ',
                          lastVisit: '11 Feb 2022',
                          daysSince: 23,
                          storeVisits: 1,
                          spent: 1000,
                          adViews: 3,
                        },
                        {
                          id: '2',
                          customer: {
                            avatar:
                              'https://api-dev-minimal-v4.vercel.app/assets/images/avatars/avatar_2.jpg',
                            contact: '(786) 148 3502',
                          },
                          purchaseType: 'delivery',
                          purchaseTime: '07 Aug 2022 ',
                          lastVisit: '11 Feb 2022',
                          daysSince: 23,
                          storeVisits: 133,
                          spent: 100,
                          adViews: 3,
                        },
                        {
                          id: '3',
                          customer: {
                            avatar:
                              'https://api-dev-minimal-v4.vercel.app/assets/images/avatars/avatar_3.jpg',
                            contact: '(786) 248 3502',
                          },
                          purchaseType: 'delivery',
                          purchaseTime: '07 Aug 2022 ',
                          lastVisit: '11 Feb 2022',
                          daysSince: 23,
                          storeVisits: 19,
                          spent: 100,
                          adViews: 3,
                        },
                        {
                          id: '4',
                          customer: {
                            avatar:
                              'https://api-dev-minimal-v4.vercel.app/assets/images/avatars/avatar_4.jpg',
                            contact: '(786) 348 3502',
                          },
                          purchaseType: 'delivery',
                          purchaseTime: '07 Aug 2022 ',
                          lastVisit: '11 Feb 2022',
                          daysSince: 23,
                          storeVisits: 12,
                          spent: 100,
                          adViews: 3,
                        },
                        {
                          id: '5',
                          customer: {
                            avatar:
                              'https://api-dev-minimal-v4.vercel.app/assets/images/avatars/avatar_5.jpg',
                            contact: 'test@amdin.com',
                          },
                          purchaseType: 'delivery',
                          purchaseTime: '07 Aug 2022 ',
                          lastVisit: '11 Feb 2022',
                          daysSince: 23,
                          storeVisits: 31,
                          spent: 100,
                          adViews: 3,
                        },
                        {
                          id: '6',
                          customer: {
                            avatar:
                              'https://api-dev-minimal-v4.vercel.app/assets/images/avatars/avatar_6.jpg',
                            contact: '(786) 648 3502',
                          },
                          purchaseType: 'delivery',
                          purchaseTime: '07 Aug 2022 ',
                          lastVisit: '11 Feb 2022',
                          daysSince: 23,
                          storeVisits: 13,
                          spent: 100,
                          adViews: 3,
                        },
                      ]}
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
