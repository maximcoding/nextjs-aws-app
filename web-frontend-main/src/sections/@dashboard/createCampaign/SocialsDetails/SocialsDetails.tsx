import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import {
  Box,
  Button,
  Container,
  Grid,
  TextField,
  Select,
  MenuItem,
  OutlinedInput,
  FormControl,
  InputAdornment,
  CircularProgress,
} from '@mui/material';
import Iconify from 'src/components/iconify/Iconify';
import { PATH_DASHBOARD } from '@/src/routes/paths';
import { useSocialContext } from '@/src/hooks/useSocialContext.hook';
import { Social, SocialPage, SocialPageAddress } from '@/src/types/api';
import useHasMounted from '@/src/hooks/useHasMounted';
import LoadingScreen from '@/src/components/loading-screen';
import StepInfo from '../components/stepInfo';
import { useUserProfileContext } from '@/src/hooks/useUserProfileContext.hook';

const SocialsDetails = ({ createCampaign }: any) => {
  const hasMounted = useHasMounted();
  const router = useRouter();
  const {
    signInFacebook,
    fetchSocialPages,
    socialPages,
    isFacebookLoading,
    setSocialDetails,
    selectedSocialPage,
  } = useSocialContext();
  const { selectedGroup } = useUserProfileContext();

  const [value, setValue] = useState('');
  const [address, setAddress] = useState<SocialPageAddress>({
    state: '',
    street: '',
    city: '',
    country: '',
  });

  const redirectSelectPosScreen = () =>
    router.push(PATH_DASHBOARD.createCampaign.selectSocialBusinessPosts);

  const handleSelectSocialPage = async (event: any) => {
    const pageId = event.target.value;
    setSocialDetails(pageId);
  };

  useEffect(() => {
    const initialValue = () => {
      if (selectedSocialPage) {
        if (selectedSocialPage.pageId) {
          setValue(selectedSocialPage.pageId);
        }
        if (selectedSocialPage?.address) {
          setAddress(selectedSocialPage?.address);
        }
      }
    };
    initialValue();
  }, [selectedSocialPage, value]);

  useEffect(() => {
    fetchSocialPages();
  }, [fetchSocialPages]);
  if (!hasMounted) {
    return <LoadingScreen />;
  }
  return (
    <Container maxWidth="lg">
      <StepInfo
        title={createCampaign?.socialsDetailsHeading}
        subtitle={createCampaign?.socialsDetailsDescription}
      />
      <Grid container spacing={2.5} mt={2} textAlign="center">
        <Grid item md={12} sm={12} xs={12}>
          {(!socialPages?.length || isFacebookLoading) && <CircularProgress size={50} />}

          {!!socialPages.length && !isFacebookLoading && (
            // MUI WARNING BUG https://github.com/mui/material-ui/issues/18494
            <FormControl sx={{ width: { xs: 1, md: 380 }, textAlign: 'left' }}>
              <Select
                labelId="select-pages"
                displayEmpty
                label="Age"
                value={selectedSocialPage?.pageName || ''}
                input={<OutlinedInput />}
                renderValue={(selected) => {
                  if (!selected) {
                    return <em>Select Facebook page</em>;
                  }
                  return selected;
                }}
                startAdornment={
                  <InputAdornment position="start">
                    <Iconify icon="logos:facebook" width={24} />
                  </InputAdornment>
                }
                onChange={handleSelectSocialPage}
              >
                {socialPages.map((page: SocialPage) => (
                  <MenuItem
                    disabled={selectedSocialPage?.pageId === page.pageId}
                    key={page.pageName}
                    value={page.pageId || ''}
                  >
                    {page.pageName}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}
        </Grid>

        <Grid sx={{ p: 0, m: 0 }} item md={6} sm={12} xs={12}>
          <TextField
            sx={{ p: 0, m: 0 }}
            variant={selectedSocialPage?.pageName ? 'filled' : undefined}
            disabled
            fullWidth
            label="Store Name"
            value={selectedSocialPage?.pageName || ''}
          />
        </Grid>
        <Grid sx={{ p: 0, m: 0 }} item md={6} sm={12} xs={12}>
          <TextField
            sx={{ p: 0, m: 0 }}
            variant={selectedSocialPage?.email ? 'filled' : undefined}
            disabled
            fullWidth
            label="Email"
            value={selectedSocialPage?.email || '---'}
          />
        </Grid>
        <Grid sx={{ p: 0, m: 0 }} item md={6} sm={12} xs={12}>
          <TextField
            sx={{ p: 0, m: 0 }}
            variant={selectedSocialPage?.phoneNumber ? 'filled' : undefined}
            disabled
            fullWidth
            label="Phone Number"
            value={0}
          />
        </Grid>
        <Grid sx={{ p: 0, m: 0 }} item md={6} sm={12} xs={12}>
          <TextField
            sx={{ p: 0, m: 0 }}
            variant={address?.street ? 'filled' : undefined}
            disabled
            fullWidth
            value={address?.street || '---'}
            label="Address"
          />
        </Grid>
        <Grid item md={6} sm={12} xs={12}>
          <TextField
            sx={{ p: 0, m: 0 }}
            variant={address?.country ? 'filled' : undefined}
            disabled
            fullWidth
            label="Country"
            value={address?.country || '---'}
          />
        </Grid>
        <Grid item md={6} sm={12} xs={12}>
          <TextField
            sx={{ p: 0, m: 0 }}
            variant={address?.state ? 'filled' : undefined}
            disabled
            fullWidth
            value={address?.state || '---'}
            label="State"
          />
        </Grid>
        <Grid sx={{ p: 0, m: 0 }} item md={6} sm={12} xs={12}>
          <TextField
            sx={{ p: 0, m: 0 }}
            variant={address?.city ? 'filled' : undefined}
            disabled
            fullWidth
            label="City"
            value={address?.city || '--'}
          />
        </Grid>
        <Grid sx={{ p: 0, m: 0 }} item md={6} sm={12} xs={12}>
          <TextField
            sx={{ p: 0, m: 0 }}
            variant="filled"
            disabled
            fullWidth
            label="Zip Code"
            value={0}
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
            disabled={!selectedSocialPage || isFacebookLoading}
            onClick={redirectSelectPosScreen}
          >
            continue
          </Button>
        </Box>
      </Grid>
    </Container>
  );
};

export default SocialsDetails;
