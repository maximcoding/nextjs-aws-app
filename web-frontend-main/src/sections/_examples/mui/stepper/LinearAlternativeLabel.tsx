import { useState } from 'react';
import {
  Box,
  Step,
  Paper,
  Button,
  Stepper,
  StepLabel,
  Typography,
  Container,
  useTheme,
  AppBar,
  TextField,
} from '@mui/material';

import Grid from '@mui/material/Grid';
import SocialContentList from '@/src/sections/@dashboard/e-commerce/shop/SocialContentList';
import AnalyticsWidgetSummary from 'src/sections/@dashboard/general/analytics/AnalyticsWidgetSummary';

const steps = ['Connect Socials', 'Connect POS', 'Launch Campaign'];

export default function LinearAlternativeLabel() {
  const theme = useTheme();
  const [activeStep, setActiveStep] = useState(0);
  const [facebookForm, setFacebookForm] = useState(false);
  const products = [
    {
      id: '1',
      name: 'Pizza pasta',
      icon: 'facebook',
      cover:
        'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80',
    },
    {
      id: '1',
      name: 'Pizza pasta',
      icon: 'instagram',
      cover:
        'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80',
    },
    {
      id: '1',
      name: 'Pizza pasta',
      icon: 'facebook',
      cover:
        'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80',
    },
    {
      id: '1',
      name: 'Pizza pasta',
      icon: 'facebook',
      cover:
        'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80',
    },
    {
      id: '1',
      name: 'Pizza pasta',
      icon: 'instagram',
      cover:
        'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80',
    },
    {
      id: '1',
      name: 'Pizza pasta',
      icon: 'instagram',
      cover:
        'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80',
    },
    {
      id: '1',
      name: 'Pizza pasta',
      icon: 'facebook',
      cover:
        'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80',
    },
    {
      id: '1',
      name: 'Pizza pasta',
      icon: 'facebook',
      cover:
        'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80',
    },
    {
      id: '1',
      name: 'Pizza pasta',
      icon: 'facebook',
      cover:
        'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80',
    },
    {
      id: '1',
      name: 'Pizza pasta',
      icon: 'facebook',
      cover:
        'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80',
    },
    {
      id: '1',
      name: 'Pizza pasta',
      icon: 'isntagram',
      cover:
        'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1470&q=80',
    },
  ];
  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  function ConnectFaceBook() {
    return (
      <Container maxWidth="lg">
        <Grid container spacing={5} mt={2} textAlign="center">
          <Grid item md={12} sm={12} xs={12} textAlign="center" justifyContent="center">
            <Typography component="h3" variant="h3">
              Socials pages
            </Typography>
            <Typography component="p" sx={{ mb: 4 }}>
              Select the social accounts you would like
              <br />
              to connect with your store
            </Typography>
          </Grid>

          <Grid item md={6} sm={12} xs={12}>
            <TextField
              variant="filled"
              disabled
              fullWidth
              label="Store Name"
              defaultValue="Pizza Pasta"
            />
          </Grid>
          <Grid item md={6} sm={12} xs={12}>
            <TextField
              variant="filled"
              disabled
              fullWidth
              label="Email"
              defaultValue="Joe@pizzapasta.com"
            />
          </Grid>
          <Grid item md={6} sm={12} xs={12}>
            <TextField
              variant="filled"
              disabled
              fullWidth
              label="Phone Number"
              defaultValue="365-374-4961"
            />
          </Grid>
          <Grid item md={6} sm={12} xs={12}>
            <TextField
              variant="filled"
              disabled
              fullWidth
              label="Address"
              defaultValue="19034 Verna Unions Apt. 164 "
            />
          </Grid>
          <Grid item md={6} sm={12} xs={12}>
            <TextField variant="filled" disabled fullWidth label="Country" defaultValue="USA" />
          </Grid>
          <Grid item md={6} sm={12} xs={12}>
            <TextField variant="filled" disabled fullWidth label="State" defaultValue="Florida" />
          </Grid>
          <Grid item md={6} sm={12} xs={12}>
            <TextField variant="filled" disabled fullWidth label="City" defaultValue="Aventura" />
          </Grid>
          <Grid item md={6} sm={12} xs={12}>
            <TextField variant="filled" disabled fullWidth label="Zip Code" defaultValue="33180" />
          </Grid>
          <Grid item md={12} sm={12} xs={12}>
            <Button
              onClick={() => setFacebookForm(false)}
              variant="contained"
              sx={{
                px: { md: 20, sm: 10, xs: 5 },
                py: 1.5,
              }}
            >
              Continue
            </Button>
          </Grid>
        </Grid>
      </Container>
    );
  }

  function PageContent() {
    return (
      <Container>
        <Grid container>
          <Grid item md={12}>
            {/* <SocialContentList data={products} loading={false} /> */}
          </Grid>
        </Grid>
      </Container>
    );
  }

  return (
    <>
      <Button
        disabled={activeStep === 0}
        onClick={handleBack}
        sx={{
          mr: 1,
          bgcolor: theme.palette.grey[300],
          '&:hover': {
            bgcolor: theme.palette.grey[500],
          },
        }}
        variant="contained"
      >
        Back
      </Button>
      <Container maxWidth="lg">
        <AppBar sx={{ position: 'sticky', bgcolor: '#ffffff', top: '65px' }} elevation={0}>
          <Stepper activeStep={activeStep} alternativeLabel>
            {steps.map((label, index) => {
              const stepProps: { completed?: boolean } = {};
              const labelProps: {
                optional?: React.ReactNode;
              } = {};

              return (
                <Step key={label} {...stepProps}>
                  <StepLabel {...labelProps}>{label}</StepLabel>
                </Step>
              );
            })}
          </Stepper>
        </AppBar>
        {activeStep === steps.length ? (
          <></>
        ) : (
          <Container maxWidth="lg">
            <PageContent />
            {facebookForm ? (
              <ConnectFaceBook />
            ) : (
              <Box
                sx={{
                  p: 3,
                  my: 3,
                  minHeight: 120,
                  textAlign: 'center',
                }}
              >
                <Typography component="h3" variant="h3">
                  Socials pages
                </Typography>
                <Typography component="p" sx={{ mb: 8 }}>
                  Select the social accounts you would like
                  <br />
                  to connect with your store
                </Typography>
                <Grid container spacing={1.5} justifyContent="center">
                  <Grid item md={4} sm={6} xs={12}>
                    <AnalyticsWidgetSummary
                      title="Facebook"
                      buttonText="Connect"
                      icon="logos:facebook"
                      onClick={() => {
                        setFacebookForm(true);
                      }}
                      sx={{
                        bgcolor: 'transparent',
                        border: `1px solid  ${theme.palette.primary.light} `,
                      }}
                    />
                  </Grid>
                  <Grid item md={4} sm={6} xs={12}>
                    <AnalyticsWidgetSummary
                      title="Instagram"
                      buttonText="Connect"
                      icon="skill-icons:instagram"
                      sx={{
                        bgcolor: 'transparent',
                        border: `1px solid  ${theme.palette.primary.light} `,
                      }}
                    />
                  </Grid>
                  <Grid item md={4} sm={6} xs={12}>
                    <AnalyticsWidgetSummary
                      disableButton
                      buttonText="Connect"
                      title="TikTok"
                      icon="logos:tiktok-icon"
                      sx={{
                        bgcolor: 'transparent',
                        border: `1px solid  ${theme.palette.primary.light} `,
                      }}
                    />
                  </Grid>
                </Grid>
              </Box>
            )}
          </Container>
        )}
      </Container>
    </>
  );
}
