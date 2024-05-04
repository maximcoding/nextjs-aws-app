import { Box, CircularProgress, Container, Grid } from '@mui/material';
import { useSocialContext } from '@/src/hooks/useSocialContext.hook';
import { useEffect } from 'react';
import { SocialContentList } from '@/src/sections/@dashboard/e-commerce/shop';
import StepInfo from '../components/stepInfo';

export default function SelectPost({ createCampaign }: any) {
  const { socialContentList, fetchSocialContent, isFacebookLoading } = useSocialContext();

  useEffect(() => {
    fetchSocialContent();
  }, [fetchSocialContent]);

  return (
    <Container>
      <Grid container display="unset">
        <Grid item md={12}>
          <StepInfo
            title={createCampaign?.selectPostPageHeading}
            subtitle={createCampaign?.selectPostPageDescription}
          />
          <SocialContentList data={socialContentList} loading={false} />
        </Grid>
      </Grid>
      <Box
        sx={{
          flex: 1,
          height: '50vh',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          textAlign: 'center',
          flexGrow: 1,
        }}
      >
        {!socialContentList && <CircularProgress size={56} />}
      </Box>
    </Container>
  );
}
