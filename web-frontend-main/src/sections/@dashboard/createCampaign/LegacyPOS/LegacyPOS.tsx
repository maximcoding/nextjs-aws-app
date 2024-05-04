import React from 'react';
import { Grid, Box, Button } from '@mui/material';
import Typography from '@mui/material/Typography';
import StepInfo from 'src/sections/@dashboard/createCampaign/components/stepInfo/stepInfo';
import Iconify from 'src/components/iconify';

export default function LegacyPOS({ legacyPos }: any) {
  return (
    <>
      <StepInfo
        title={legacyPos?.legacyPosHeading}
        subtitle={legacyPos?.legacyPosDescription}
        subtitle2={legacyPos?.legacyPosDescriptionTwo}
      />
      <Grid container justifyContent="center">
        <Grid
          item
          md={2}
          sm={3}
          xs={4}
          sx={{ display: 'flex', justifyContent: 'center' }}
          textAlign="center"
        >
          <Iconify
            icon="bi:shop"
            width={54}
            sx={{ border: '2px solid   #3fd3f1', py: 1, borderRadius: '50%' }}
          />
        </Grid>
        <Grid item md={2} sm={3} xs={4} textAlign="center">
          <Box>
            <Iconify
              icon="mdi:tick-circle"
              width={45}
              color="success.main"
              sx={{ background: '#ffffff' }}
            />
            <Box
              sx={{
                borderBottom: '3px solid',
                borderColor: ' #3fd3f1',
                position: 'relative',
                bottom: '30px',
                zIndex: -10,
              }}
            />
          </Box>
        </Grid>
        <Grid item md={2} sm={3} xs={4} display="flex" justifyContent="center">
          <Box
            sx={{
              border: '2px solid  #3fd3f1',
              borderRadius: '50%',
              text: 'center',
              p: '10px',
            }}
          >
            <Box
              component="img"
              src="/logo/Favicon.png"
              sx={{
                width: '25px',
                height: '30px',
                padding: '3px',
              }}
            />
          </Box>
        </Grid>
        <Grid item md={12} sm={12} xs={12} mt="20px">
          <Box display="flex" justifyContent="center" alignItems="center">
            <Iconify icon="mdi:tick-circle" width={25} color="secondary.main" sx={{ mr: 2 }} />
            <Box>
              <Typography variant="body2">{legacyPos?.goToSettings}</Typography>
              <Typography variant="caption">Caption</Typography>
            </Box>
          </Box>
        </Grid>
        <Box sx={{ borderLeft: '1px solid #e5e8eb', height: '43px', mr: '110px' }} />
        <Grid item md={12} sm={12} xs={12}>
          <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            ml={{ xs: 1.5, sm: 4, md: 2.5 }}
          >
            <Iconify icon="mdi:tick-circle" width={25} color="secondary.main" sx={{ mr: 2 }} />
            <Box>
              <Typography variant="body2"> {legacyPos?.goToIntegrations}</Typography>
              <Typography variant="caption">Caption</Typography>
            </Box>
          </Box>
        </Grid>
        <Box sx={{ borderLeft: '1px solid #e5e8eb', height: '43px', mr: '110px' }} />
        <Grid item md={12} sm={12} xs={12}>
          <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            mr={{ xs: 5, sm: 5, md: 3.5 }}
          >
            <Iconify icon="mdi:tick-circle" width={25} color="secondary.main" sx={{ mr: 2 }} />
            <Box>
              <Typography variant="body2"> {legacyPos?.addRulrr}</Typography>
              <Typography variant="caption">Caption</Typography>
            </Box>
          </Box>
        </Grid>
        <Grid item md={12} sm={12} xs={12}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <Button
              color="primary"
              onClick={() => {
                // router.push('manualconnect');
              }}
              variant="contained"
              sx={{
                mt: '60px',
                mb: '10px',
                py: 1.5,
                width: { xs: '100%', sm: '37%', md: '37%' },
              }}
            >
              Validate
            </Button>
          </Box>
        </Grid>
        <Grid item md={12} sm={12} xs={12}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <Button
              color="primary"
              onClick={() => {
                // router.push('manualconnect');
              }}
              variant="outlined"
              sx={{
                py: 1.5,
                width: { xs: '100%', sm: '37%', md: '37%' },
              }}
            >
              Skip
            </Button>
          </Box>
        </Grid>
      </Grid>
    </>
  );
}
