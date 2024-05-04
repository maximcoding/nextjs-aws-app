import { useRouter } from 'next/router';
import { Container, Grid, TextField, Box, Button } from '@mui/material';
import Iconify from 'src/components/iconify';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useUserProfileContext } from '@/src/hooks/useUserProfileContext.hook';
import useStoreManualConnection from '@/src/hooks/useStoreManualConnection';
import { SearchLocationDialog } from '@/src/sections/@dashboard/createCampaign/ManualConnect/SearchLocationDialog';
import { LoadingButton } from '@mui/lab';
import StepInfo from '../components/stepInfo';

export default function ManualConnect({ manualConnect }: any) {
  const router = useRouter();
  const { selectedPos, selectedStore, setSelectedStore } = useUserProfileContext();
  const [isProcess, setIsProcess] = useState<boolean>(false);
  const redirectUploadFile = () => router.push('uploadfile');
  const [storeName, setStoreName] = useState<string>('');
  const onStoreCreated = useCallback(redirectUploadFile, [redirectUploadFile]);
  const { connectStore, setLocation, location, isLoading } = useStoreManualConnection({
    imageUri: selectedPos?.posImageUrl,
    posType: selectedPos?.pos,
    onStoreCreated,
  });

  const handleContinue = async () => {
    setIsProcess(true);
    if (selectedStore) {
      await onStoreCreated();
    } else {
      await connectStore({
        storeName: storeName || '',
        storeType: selectedPos?.pos || '',
      });
    }
    setIsProcess(false);
  };

  const isContinueDisabled = () => {
    const value = !location || !storeName || !selectedPos?.pos;
    return value;
  };
  useEffect(() => {
    if (selectedStore?.name && !storeName) {
      setStoreName(selectedStore?.name);
    }
  }, [selectedStore, storeName]);

  const onStoreNameChange = (value: string) => {
    setStoreName(value);
  };

  return (
    <Container>
      <StepInfo
        title={manualConnect?.manualConnectHeading}
        subtitle={manualConnect?.manualConnectDescriptionOne}
        subtitle2={manualConnect?.manualConnectDescriptionTwo}
      />

      <Grid container justifyContent="center" rowGap={1}>
        <Grid container justifyContent="center" maxWidth="lg" pb="16px">
          <Grid item md={2} sm={3} xs={3} textAlign="center">
            <Iconify icon="bi:shop" width={45} color="success.main" />
          </Grid>
          <Grid item md={2} sm={3} xs={3} textAlign="center">
            <Iconify icon="material-symbols:double-arrow" width={45} color="success.main" />
          </Grid>
          <Grid item md={2} sm={3} xs={3} display="flex" justifyContent="center">
            <Box component="img" src="/logo/Favicon.png" width={30} />
          </Grid>
        </Grid>

        <Grid item md={12} sm={12} xs={12}>
          <Box
            // my={2}
            sx={{
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <TextField
              variant="outlined"
              sx={{ width: { xs: '100%', sm: '100%', md: '37%' } }}
              placeholder="Store Name"
              value={selectedStore?.name}
              onChange={(event) => onStoreNameChange(event.target.value.trim())}
            />
          </Box>
        </Grid>
        <Grid item md={12} sm={12} xs={12}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <TextField
              variant="outlined"
              disabled
              value={selectedPos?.pos}
              sx={{ width: { xs: '100%', sm: '100%', md: '37%' } }}
              placeholder="POS type"
            />
          </Box>
        </Grid>
        <Grid item md={12} sm={12} xs={12}>
          <SearchLocationDialog setLocation={setLocation} location={location} />
        </Grid>
        <Grid item md={12} sm={12} xs={12} display="flex" justifyContent="center">
          <Box
            sx={{
              p: 2,
              width: { xs: '100%', sm: '100%', md: '37%' },
              background: '#FFFFFF',
              borderRadius: '16px',
              boxShadow:
                ' 0px 0px 2px rgba(145, 158, 171, 0.2), 0px 12px 24px -4px rgba(145, 158, 171, 0.12)',
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Box> {manualConnect?.manualConnectLocationCardText[0]}</Box>
              <Box>{location?.street}</Box>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Box> {manualConnect?.manualConnectLocationCardText[1]}</Box>
              <Box>{location?.city}</Box>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Box> {manualConnect?.manualConnectLocationCardText[2]}</Box>
              <Box>{location?.state}</Box>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Box> {manualConnect?.manualConnectLocationCardText[3]}</Box>
              <Box>{location?.country}</Box>
            </Box>
          </Box>
        </Grid>
        <Grid item md={12} sm={12} xs={12}>
          <Box sx={{ display: 'flex', justifyContent: 'center' }}>
            <LoadingButton
              color="inherit"
              size="large"
              variant="contained"
              onClick={handleContinue}
              loading={isLoading || isProcess}
              disabled={isContinueDisabled()}
              sx={{
                py: 1.5,
                width: { xs: '100%', sm: '100%', md: '37%' },
                bgcolor: 'primary.main',
                color: (theme) => (theme.palette.mode === 'light' ? 'common.white' : 'grey.800'),
                '&:hover': {
                  bgcolor: 'primary.main',
                  color: (theme) => (theme.palette.mode === 'light' ? 'common.white' : 'grey.800'),
                },
              }}
            >
              Continue
            </LoadingButton>
          </Box>
        </Grid>
      </Grid>
    </Container>
  );
}
