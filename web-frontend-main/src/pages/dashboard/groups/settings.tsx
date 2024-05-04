import { useState } from 'react';
import Head from 'next/head';
import { Tab, Card, Tabs, Container, Box } from '@mui/material';
import { contentfulClient, EntryResponse } from 'src/contentful';
import { _userAbout } from '@/src/_mock/arrays';
import { useSettingsContext } from '@/src/components/settings';
import { useAuthContext } from '@/src/hooks/useAuthContext.hook';
import DashboardLayout from '../../../layouts/dashboard';
import Iconify from '../../../components/iconify';
import { ProfileCover } from '../../../sections/@dashboard/user/profile';
import { Store, SocialAccount, SharedAssets, Billing } from '../../../sections/@dashboard/Settings';

UserProfilePage.getLayout = (page: React.ReactElement) => (
  <DashboardLayout pageName="Group Settings">{page}</DashboardLayout>
);

type UserProfilePageProps = {
  content: EntryResponse;
};

export const getStaticProps: () => Promise<{
  props: { content: EntryResponse | null };
}> = async () => {
  const content = await contentfulClient.getEntry('6LsadG0OEW3RwuybcuEu9v');
  return { props: { content } };
};

export default function UserProfilePage({ content }: UserProfilePageProps) {
  const { themeStretch } = useSettingsContext();
  const { user } = useAuthContext();
  const [currentTab, setCurrentTab] = useState('store');

  const TABS = [
    {
      value: 'store',
      label: content?.fields?.tabOneHeading,
      icon: <Iconify icon={content?.fields?.tabOneIcon} />,
      component: <Store settingsContent={content?.fields} />,
    },
    {
      value: 'socialAccounts',
      label: content?.fields?.tabTwoHeading,
      icon: <Iconify icon={content?.fields?.tabTwoIcon} />,
      component: <SocialAccount settingsContent={content?.fields} />,
    },
    // {
    //   value: 'sharedAssets',
    //   label: content?.fields?.tabThreeHeading,
    //   icon: <Iconify icon={content?.fields?.tabThreeIcon} />,
    //   component: <SharedAssets contentContent={content?.fields} />,
    // },
    // {
    //   value: 'billing',
    //   label: content?.fields?.tabFourHeading,
    //   icon: <Iconify icon={content?.fields?.tabFourIcon} />,
    //   component: <Billing />,
    // },
  ];

  return (
    <>
      <Head>
        <title> {content?.fields?.pageTitle}</title>
      </Head>

      <Container maxWidth={themeStretch ? false : 'lg'}>
        {/* <CustomBreadcrumbs
          heading="Group content"
          links={[
            { name: 'Dashboard', href: PATH_DASHBOARD.root },
            { name: 'User', href: PATH_DASHBOARD.user.root },
            { name: user?.displayName },
          ]}
        /> */}
        <Card
          sx={{
            mb: 3,
            height: 280,
            position: 'relative',
          }}
        >
          <ProfileCover name={user?.displayName} role={_userAbout.role} cover={_userAbout.cover} />

          <Tabs
            value={currentTab}
            onChange={(event, newValue) => setCurrentTab(newValue)}
            sx={{
              width: 1,
              bottom: 0,
              zIndex: 9,
              position: 'absolute',
              bgcolor: 'background.paper',
              '& .MuiTabs-flexContainer': {
                pr: { md: 3 },
                justifyContent: {
                  sm: 'center',
                  md: 'flex-end',
                },
              },
            }}
          >
            {TABS.map((tab) => (
              <Tab key={tab.value} value={tab.value} icon={tab.icon} label={tab.label} />
            ))}
          </Tabs>
        </Card>

        {TABS.map(
          (tab) => tab.value === currentTab && <Box key={tab.value}> {tab.component} </Box>
        )}
      </Container>
    </>
  );
}
