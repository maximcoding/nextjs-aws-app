import React, { useCallback, useState } from 'react';
import { useRouter } from 'next/router';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Typography from '@mui/material/Typography';
import { Container, Button, Box, InputAdornment } from '@mui/material';
import Grid from '@mui/material/Grid';
import SearchIcon from '@mui/icons-material/Search';
import TextField from '@mui/material/TextField';
import useStorePOS, { AvailablePOSItem, ParentScreen } from '@/src/hooks/useStorePOS.hook';
import { PosConfig } from '@/src/types/api';
import { PATH_DASHBOARD } from '@/src/routes/paths';
import { useUserProfileContext } from '@/src/hooks/useUserProfileContext.hook';
import { appLocalStorage } from '@/src/utils/localStorage';
import StepInfo from '../components/stepInfo';

interface StorePOSProps {
  parentScreen: ParentScreen;
  onManualConnect: (posType?: string, posImageUrl?: string) => void;
  onPushEventConnect: (pos: PosConfig, posImageUrl: string) => void;
  onLoad?: () => void;
  bottomContent?: React.ReactElement;
  finishCloverIntegration?: boolean;
}

export default function ConnectPOS({ connectPOS }: any) {
  const { push } = useRouter();
  const { selectedPos, setSelectedPos } = useUserProfileContext();

  const redirectOnPush = useCallback(() => {
    // TODO open external link
  }, []);

  const redirectToManual = useCallback(
    () => push(PATH_DASHBOARD.createCampaign.connectStoreManually),
    [push]
  );

  const onPushEventConnect = (pos: PosConfig, posImageUrl: string) => {
    setSelectedPos({ pos: pos.key, posImageUrl });
    appLocalStorage.setItem('selectedPos', { pos: pos.key, posImageUrl });
    redirectOnPush();
  };

  const onManualConnect = useCallback(
    (pos?: string, posImageUrl?: string) => {
      setSelectedPos({ pos, posImageUrl });
      redirectToManual();
    },
    [redirectToManual, setSelectedPos]
  );

  const {
    availablePOSList,
    isConnectingPOS,
    handleCloverConnection,
    isCloverPresent,
    cloverIconUrl,
  } = useStorePOS({ onManualConnect, onPushEventConnect, parentScreen: '/connectPOS' });

  const isSelected = (pos: AvailablePOSItem) => pos.key === selectedPos?.pos;

  return (
    <>
      <Container maxWidth="xl">
        {!!availablePOSList.length && !isConnectingPOS && (
          <Box
            sx={{
              position: 'relative',
              '&:after': {
                content: '""',
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                height: '90px' /* Change this value to adjust the height of the blurred area */,
                background:
                  'linear-gradient(to bottom, rgba(255,255,255,0) 0%, rgba(255,255,255,1) 100%)',
                filter: 'blur(0px)' /* Change this value to adjust the amount of blur */,
              },
            }}
          >
            <Box maxWidth="xl" sx={{}}>
              <StepInfo
                title={connectPOS?.connectPosHeading}
                subtitle={connectPOS?.connectPosDescription}
              />
              <Grid container spacing={1}>
                <Grid item md={12} sm={12} xs={12} display="flex" justifyContent="center">
                  <TextField
                    sx={{ width: { sm: '100%', md: '400px' }, my: 1 }}
                    placeholder="search"
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <SearchIcon />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
                {(availablePOSList || [])?.map((obj, index) => {
                  return (
                    <React.Fragment key={index}>
                      <Grid item md={0.2} />
                      <Grid
                        key={index}
                        item
                        sm={3}
                        xs={6}
                        md={2.2}
                        display="flex"
                        justifyContent="center"
                      >
                        <Card
                          sx={{
                            cursor: 'pointer',
                            maxWidth: '300px',
                            minWidth: '100px',
                            width: { sm: '160px', md: '140px', lg: '180px' },
                            border: '2px solid white',
                            opacity: !isSelected(obj) ? 0.7 : 1,
                            borderColor: isSelected(obj) ? '#3fd3f1' : 'white',
                            '.add-cart-btn': {
                              opacity: 1,
                            },
                          }}
                          onClick={obj.onPress}
                        >
                          <CardMedia
                            component="img"
                            sx={{
                              height: 'auto',
                              width: '80%',
                              align: 'center',
                              margin: 'auto',
                              p: '5px',
                            }}
                            image={obj.image}
                          />
                          <CardContent>
                            <Typography
                              gutterBottom
                              sx={{
                                fontSize: {
                                  xs: '14px',
                                  sm: '14px',
                                  md: '14',
                                  lg: '16px',
                                },
                                fontWeight: {
                                  xs: 'bold',
                                  sm: 'bold',
                                  md: 'bolder',
                                  lg: '700',
                                },
                              }}
                              component="div"
                              textAlign="center"
                            >
                              {obj.name}
                            </Typography>
                          </CardContent>
                        </Card>
                      </Grid>
                    </React.Fragment>
                  );
                })}
              </Grid>
            </Box>
          </Box>
        )}
      </Container>
      <Grid display="flex" justifyContent="center" item md={12} sm={12} xs={12}>
        <Box sx={{ position: 'fixed', bottom: 40, width: { xs: '90%', sm: '80%', md: '20%' } }}>
          <Button
            onClick={() => onManualConnect}
            color="secondary"
            // onClick={onManualConnect}
            variant="contained"
            sx={{ py: 1.5, width: { xs: '100%', sm: '100%', md: '100%' } }}
          >
            Can’t find your POS?
          </Button>
        </Box>
      </Grid>
    </>
  );
}
