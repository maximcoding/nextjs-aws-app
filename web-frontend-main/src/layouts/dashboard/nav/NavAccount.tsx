import NextLink from 'next/link';
import { styled, alpha } from '@mui/material/styles';
import { Box, Link, Typography } from '@mui/material';
import { PATH_DASHBOARD } from '@/src/routes/paths';
import { useAuthContext } from '@/src/hooks/useAuthContext.hook';
import { CustomAvatar } from '../../../components/custom-avatar';
import { useUserProfileContext } from '@/src/hooks/useUserProfileContext.hook';

const StyledRoot = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  padding: theme.spacing(2, 1),
  borderRadius: Number(theme.shape.borderRadius) * 1.5,
  backgroundColor: alpha(theme.palette.grey[500], 0.12),
  transition: theme.transitions.create('opacity', {
    duration: theme.transitions.duration.shorter,
  }),
}));

// ----------------------------------------------------------------------

export default function NavAccount() {
  const { user } = useAuthContext();
  const {userProfile} = useUserProfileContext();

  return (
    <Link
      component={NextLink}
      prefetch={false}
      href={PATH_DASHBOARD.user.account}
      underline="none"
      color="inherit"
    >
      <StyledRoot>
        <CustomAvatar src={user?.photoURL} alt={user?.displayName} name={user?.displayName} />

        <Box sx={{ ml: 2, minWidth: 0 }}>
          <Typography variant="subtitle2" noWrap>
            {userProfile?.firstName}  {userProfile?.lastName}
          </Typography>
           

          <Typography variant="body2" noWrap sx={{ color: 'text.secondary' }}>
            {userProfile?.email}
          </Typography>
        </Box>
      </StyledRoot>
    </Link>
  );
}
