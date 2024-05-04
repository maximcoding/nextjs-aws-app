import { Box, Container, useTheme, Grid, Button, Link } from '@mui/material';
import AnalyticsWidgetSummary from 'src/sections/@dashboard/general/analytics/AnalyticsWidgetSummary';
import StepInfo from '@/src/sections/@dashboard/createCampaign/components/stepInfo';
import { useRouter } from 'next/router';
import { PATH_DASHBOARD } from '@/src/routes/paths';
import { useSocialContext } from '@/src/hooks/useSocialContext.hook';
import Icon from '@/src/components/color-utils/Icon';
import { useUserProfileContext } from '@/src/hooks/useUserProfileContext.hook';
import { useState } from 'react';
import { Social } from '@/src/types/api';

// !!! Facebook Limitations !!!
// - Short-lived User access tokens are valid for one hour.
// - Long-lived User access tokens are valid for 60 days.
// - Short-lived Page access tokens are valid for one hour.
// - Long-lived Page access tokens are have no expiration date.

const LoginSocials = ({ content }: any) => {
  const theme = useTheme();
  const { push } = useRouter();
  const {
    signInFacebook,
    signOutFacebook,
    isFacebookConnected,
    isFacebookLoading,
    selectedSocialPage,
    cleanPreviousCampaignData,
  } = useSocialContext();

  const { selectedGroup } = useUserProfileContext();

  const navigateNextScreen = () => {
    let nextScreen = PATH_DASHBOARD.createCampaign.selectSocialBusinessPage;
    const socialPages: Social[] | undefined = selectedGroup?.socials;
    if (!!socialPages?.length) {
      if (selectedSocialPage?.pageId) {
        cleanPreviousCampaignData();
        nextScreen = PATH_DASHBOARD.createCampaign.selectSocialBusinessPosts;
      }
    }

    push(nextScreen);
  };

  const handleFacebookConnect = () => {
    if (isFacebookConnected) {
      signOutFacebook();
    } else {
      signInFacebook();
    }
  };

  return (
    <Container maxWidth="lg">
      <Box>
        <StepInfo
          title={content?.connectSocialsHeading}
          subtitle={content?.connectSocialsDescription}
        />
        <Grid container spacing={1.5} justifyContent="center">
          <Grid item md={4} sm={6} xs={12}>
            <AnalyticsWidgetSummary
              title="Facebook"
              isLoading={isFacebookLoading}
              isChecked={isFacebookConnected}
              buttonText="Connect"
              icon="logos:facebook"
              onClick={handleFacebookConnect}
              sx={{
                bgcolor: 'transparent',
                border: `1px solid  ${theme.palette.primary.light} `,
              }}
            />
          </Grid>
          <Grid item md={4} sm={6} xs={12}>
            <AnalyticsWidgetSummary
              disabled={true}
              buttonText={false ? 'Disconnect' : 'Connect'}
              title="Instagram"
              icon="skill-icons:instagram"
              sx={{
                bgcolor: 'transparent',
                border: `1px solid  ${theme.palette.primary.light} `,
              }}
            />
          </Grid>
          <Grid item md={4} sm={6} xs={12}>
            <AnalyticsWidgetSummary
              disabled={true}
              buttonText={false ? 'Disconnect' : 'Connect'}
              disableButton
              title="TikTok"
              icon="logos:tiktok-icon"
              sx={{
                bgcolor: 'transparent',
                border: `1px solid  ${theme.palette.primary.light} `,
              }}
            />
          </Grid>
        </Grid>
        <Grid display="flex" justifyContent="center">
          <Box
            sx={{
              position: 'fixed',
              bottom: 20,
              p: 2,
              width: { xs: '100%', sm: '80%', md: '27%' },
            }}
          >
            <Button
              variant="contained"
              sx={{
                fontSize: { xs: '12px', sm: '12px', md: '14px' },
                width: { xs: '100%', sm: '100%' },
                py: { xs: 1, sm: 1.5 },
                px: { xs: 7, sm: 9, md: 8 },
                '&.Mui-disabled': {
                  background: '#3FD3F129',
                  color: 'primary.dark',
                },
              }}
              disabled={!isFacebookConnected}
              onClick={navigateNextScreen}
            >
              continue
            </Button>
          </Box>
        </Grid>
      </Box>
    </Container>
  );
};

export default LoginSocials;
