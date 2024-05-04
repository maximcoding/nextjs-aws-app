// @ts-nocheck
import { useState } from 'react';
import { useRouter } from 'next/router';
import StepInfo from 'src/sections/@dashboard/createCampaign/components/stepInfo';
import {
  Box,
  Grid,
  FormControl,
  Select,
  InputAdornment,
  MenuItem,
  OutlinedInput,
  Typography,
  Button,
} from '@mui/material';
import Iconify from 'src/components/iconify';
import { PATH_DASHBOARD } from '@/src/routes/paths';

const options = ['Option 1', 'Option 2', 'Option 3'];

export default function SelectStore({ selectStore }: any) {
  const router = useRouter();
  const { posImage } = router.query;
  const [value, setValue] = useState('');

  return (
    <>
      <StepInfo
        title={selectStore?.selectStoreHeading}
        subtitle={selectStore?.selectStoreDescription}
      />
      <Box>
        <Grid container rowSpacing={2} mt={2}>
          <Grid container justifyContent="center">
            <Grid
              item
              md={2}
              sm={3}
              xs={4}
              sx={{ display: 'flex', justifyContent: 'center' }}
              textAlign="center"
            >
              {posImage ? (
                <img
                  alt="logo"
                  src={posImage}
                  style={{
                    border: '2px solid   #3fd3f1',
                    padding: '10px',
                    borderRadius: '50%',
                    width: '50px',
                  }}
                />
              ) : (
                <Iconify
                  icon="bi:shop"
                  width={45}
                  sx={{ border: '2px solid   #3fd3f1', py: 1, borderRadius: '50%' }}
                />
              )}
            </Grid>
            <Grid item md={2} sm={3} xs={4} display="flex" justifyContent="center">
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  position: 'relative',
                  '&:before': {
                    content: '""',
                    border: '1px solid #3fd3f1',
                    display: 'block',
                    transform: 'rotate(180deg)',
                    position: 'absolute',
                    width: { xs: '50px', sm: '100px', md: '80px' },
                    top: '20px',
                    left: { xs: '-35px', sm: '-100px', md: '-80px' },
                  },
                  '&:after': {
                    content: '""',
                    border: '1px solid #3fd3f1',
                    display: 'block',
                    transform: 'rotate(180deg)',
                    position: 'absolute',
                    width: { xs: '40px', sm: '95px', md: '80px' },
                    top: '20px',
                    left: { xs: '43px', sm: '40px', md: '40px' },
                  },
                }}
              >
                <Iconify
                  icon="mdi:tick-circle"
                  width={45}
                  color="success.main"
                  sx={{
                    backgroundColor: 'white',
                  }}
                />
              </Box>
            </Grid>
            <Grid item md={2} sm={3} xs={4} display="flex" justifyContent="center">
              <Box
                sx={{
                  border: '2px solid  #3fd3f1',
                  borderRadius: '50%',
                  p: '9px',
                }}
              >
                <Box
                  component="img"
                  src="/logo/Favicon.png"
                  sx={{
                    width: '30px',
                    height: '30px',
                  }}
                />
              </Box>
            </Grid>
            <Grid item md={12} sm={12} xs={12} display="flex" justifyContent="center">
              Connection Successful
            </Grid>
          </Grid>
          <Grid item md={12} sm={12} xs={12} display="flex" justifyContent="center">
            <Typography>Please select the store from the list</Typography>
          </Grid>
          <Grid item md={12} sm={12} xs={12} display="flex" justifyContent="center">
            <FormControl
              sx={{
                width: { xs: 1, md: 380 },
              }}
            >
              <Select
                displayEmpty
                input={<OutlinedInput />}
                renderValue={(selected) => {
                  if (selected.length === 0) {
                    return <em>Select Store</em>;
                  }

                  return selected;
                }}
                startAdornment={
                  <InputAdornment position="start">
                    <Iconify icon="material-symbols:add-shopping-cart" width={24} />
                  </InputAdornment>
                }
                value={value}
                onChange={(event) => setValue(event.target.value)}
              >
                <MenuItem value="">
                  <em>None</em>
                </MenuItem>
                {options.map((option) => (
                  <MenuItem key={option} value={option}>
                    {option}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item md={12} sm={12} xs={12}>
            <Box sx={{ display: 'flex', justifyContent: 'center' }}>
              <Button
                onClick={() => {
                  router.push(PATH_DASHBOARD.createCampaign.launchCampaign);
                }}
                variant="contained"
                sx={{ py: 1.5, width: { xs: 1, md: 380 } }}
              >
                Continue
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Box>
    </>
  );
}
