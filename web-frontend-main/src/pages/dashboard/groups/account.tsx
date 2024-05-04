import { useState } from 'react';
import Head from 'next/head';
import { Container, Tab, Tabs, Box } from '@mui/material';
import { contentfulClient, EntryResponse } from 'src/contentful';
import { useSettingsContext } from '@/src/components/settings';
import DashboardLayout from '../../../layouts/dashboard';
import Iconify from '../../../components/iconify';
import CustomBreadcrumbs from '../../../components/custom-breadcrumbs';
import {
  AccountGeneral,
  AccountNotifications,
  AccountChangePassword,
} from '../../../sections/@dashboard/user/account';

UserAccountPage.getLayout = (page: React.ReactElement) => <DashboardLayout>{page}</DashboardLayout>;

export const getStaticProps: () => Promise<{
  props: { content: EntryResponse | null };
}> = async () => {
  const content = await contentfulClient.getEntry('1rbGRFCpWdjKwa0vP9Tc7G');
  return { props: { content } };
};

type UserAccountPageProps = {
  content?: EntryResponse;
};

export default function UserAccountPage({ content }: UserAccountPageProps) {
  const { themeStretch } = useSettingsContext();

  const [currentTab, setCurrentTab] = useState('general');

  const TABS = [
    {
      value: 'general',
      label: content?.fields?.tabOneHeading,
      icon: <Iconify icon={content?.fields?.tabOneIcon} />,
      component: <AccountGeneral userSettingsContent={content?.fields} />,
    },

    {
      value: 'notifications',
      label: content?.fields?.tabTwoHeading,
      icon: <Iconify icon={content?.fields?.tabTwoIcon} />,
      component: <AccountNotifications />,
    },

    // {
    //   value: 'change_password',
    //   label: content?.fields?.tabThreeHeading,
    //   icon: <Iconify icon={content?.fields?.tabThreeIcon} />,
    //   component: <AccountChangePassword userSettingsContent={content?.fields} />,
    // },
  ];

  return (
    <>
      <Head>
        <title>{content?.fields?.pageTitle} </title>
      </Head>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        <CustomBreadcrumbs heading={currentTab} />

        <Tabs value={currentTab} onChange={(event, newValue) => setCurrentTab(newValue)}>
          {TABS.map((tab) => (
            <Tab key={tab.value} label={tab.label} icon={tab.icon} value={tab.value} />
          ))}
        </Tabs>

        {TABS.map(
          (tab) =>
            tab.value === currentTab && (
              <Box key={tab.value} sx={{ mt: 5 }}>
                {tab.component}
              </Box>
            )
        )}
      </Container>
    </>
  );
}
