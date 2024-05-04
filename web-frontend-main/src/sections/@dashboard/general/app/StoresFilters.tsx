import React from 'react';
import { Avatar, Box, Chip, Divider, Grid, Tab, Tabs, Typography, useTheme } from '@mui/material';
import { useStatistics } from '@/src/hooks/useStatistics.hook';
import { useUserProfileContext } from '@/src/hooks/useUserProfileContext.hook';
import stringAvatar from '@/src/utils/stringAvatar';

const StoresFilters = () => {
  const { stores, selectedStore, selectedGroup, isStoresLoaded, setSelectedStore } =
    useUserProfileContext();

  const theme = useTheme();
  const { statisticsFilter, setStatisticsFilter, filterOptions } = useStatistics();
  return (
    <>
      <Grid item md={6} display="flex" justifyContent="start" alignItems="center">
        <Typography component="h5" variant="h5">
          My Stores
        </Typography>
      </Grid>
      <Grid item md={6} display="flex" justifyContent="end" alignContent="center">
        {filterOptions.map((option, index) => {
          return (
            <Chip
              key={index}
              onClick={() => {
                setStatisticsFilter(option.value);
              }}
              label={option.value === '1-day' ? 'Latest' : ` Last ${option.value}`}
              sx={{
                m: '6px',
                backgroundColor:
                  statisticsFilter === option.value ? 'primary.main' : 'primary.lighter',
                color: statisticsFilter === option.value ? 'white' : 'primary.dark',
                ':hover': {
                  backgroundColor: 'primary.dark',
                  color: 'white',
                },
              }}
            />
          );
        })}
      </Grid>
      <Grid item md={12}>
        <Divider />
      </Grid>
      <Grid item md={12}>
        <Grid display="flex">
          <Box sx={{ mr: '8rem' }}>
            <Avatar sx={{ width: 56, height: 56, mx: 'auto' }} src={selectedGroup?.avatarUrl} />
            All Stores
          </Box>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'left',
              flexWrap: 'nowrap',
              listStyle: 'none',
              padding: theme.spacing(0.5),
              margin: 0,
              overflow: 'auto',
              maxWidth: '1100px',
            }}
          >
            {isStoresLoaded ? (
              <Tabs
                variant="scrollable"
                value={false}
                scrollButtons="auto"
                aria-label="scrollable auto tabs example"
              >
                {stores.map((data) => {
                  return (
                    <Tab
                      sx={{}}
                      onClick={() => {
                        setSelectedStore(data);
                      }}
                      key={data.id}
                      label={
                        <Box>
                          <Avatar
                            {...stringAvatar(data?.name)}
                            sx={{
                              width: 56,
                              height: 56,
                              mx: 'auto',
                              border: data?.id === selectedStore?.id ? '1.5px solid' : '',
                              borderColor: '#3FD3F1',
                            }}
                          />
                          <Typography>{data?.name}</Typography>
                        </Box>
                      }
                    />
                  );
                })}
              </Tabs>
            ) : (
              'Loading'
            )}
          </Box>
        </Grid>
      </Grid>
    </>
  );
};

export default StoresFilters;
