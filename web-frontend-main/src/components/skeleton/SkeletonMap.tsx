// @mui
import {  Grid, Skeleton } from '@mui/material';

// ----------------------------------------------------------------------

export default function SkeletonMap() {
  return (
    <Grid container spacing={2}>
      <Grid item md={8}>
        <Skeleton variant="rectangular" sx={{ height: 360, borderRadius: 2 }} />
      </Grid>
      <Grid item md={4}>
        <Skeleton variant="rectangular" sx={{ height: 360, borderRadius: 2 }} />
      </Grid>
      <Grid item md={12}>
        <Skeleton variant="text" sx={{ fontSize: '1rem' }} />
      </Grid>
      <Grid item md={4}>
        <Skeleton variant="rectangular" sx={{ height: 180, borderRadius: 2 }} />
      </Grid>
      <Grid item md={4}>
        <Skeleton variant="rectangular" sx={{ height: 180, borderRadius: 2 }} />
      </Grid>
      <Grid item md={4}>
        <Skeleton variant="rectangular" sx={{ height: 180, borderRadius: 2 }} />
      </Grid>
      <Grid item md={8}>
        <Skeleton variant="rectangular" sx={{ height: 360, borderRadius: 2 }} />
      </Grid>
      <Grid item md={4}>
        <Skeleton variant="rectangular" sx={{ height: 360, borderRadius: 2 }} />
      </Grid>
    </Grid>
  );
}
