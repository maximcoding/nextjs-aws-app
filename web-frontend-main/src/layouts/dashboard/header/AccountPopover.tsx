import { useState } from 'react';
// next
import { useRouter } from 'next/router';
// @mui
import { alpha } from '@mui/material/styles';
import {
  Box,
  Divider,
  Typography,
  Stack,
  MenuItem,
  ListItemIcon,
  TextField,
  InputAdornment,
} from '@mui/material';
import { useUserProfileContext } from '@/src/hooks/useUserProfileContext.hook';
import { useSnackbar } from 'notistack';
import useAuthenticator from '@/src/hooks/useAuthenticator.hook';
import { useAuthContext } from '@/src/hooks/useAuthContext.hook';
import Iconify from '@/src/components/iconify';
import { PATH_AUTH } from '@/src/routes/paths';
import { CustomAvatar } from '../../../components/custom-avatar';
import MenuPopover from '../../../components/menu-popover';
import { IconButtonAnimate } from '../../../components/animate';

const OPTIONS: any = [
  // {
  //   label: 'Home',
  //   linkTo: '/',
  // },
  // {
  //   label: 'Profile',
  //   linkTo: PATH_DASHBOARD.user.profile,
  // },
  // {
  //   label: 'Settings',
  //   linkTo: PATH_DASHBOARD.user.account,
  // },
];

// ----------------------------------------------------------------------

export default function AccountPopover() {
  const { userProfile, fetchStoresByGroupId, selectedGroup } = useUserProfileContext();
  const [selectedStoreIcon, setSelectedSoreIcon] = useState(selectedGroup?.avatarUrl);
  const { replace, push } = useRouter();

  const { user } = useAuthContext();
  const { signOut } = useAuthenticator();

  const { enqueueSnackbar } = useSnackbar();

  const [openPopover, setOpenPopover] = useState<HTMLElement | null>(null);

  const handleOpenPopover = (event: React.MouseEvent<HTMLElement>) => {
    setOpenPopover(event.currentTarget);
  };

  const handleClosePopover = () => {
    setOpenPopover(null);
  };

  const handleLogout = async () => {
    try {
      handleClosePopover();
      await signOut();
      await replace(PATH_AUTH.login);
    } catch (error) {
      console.error(error);
      enqueueSnackbar('Unable to logout!', { variant: 'error' });
    }
  };

  const handleClickItem = (path: string) => {
    handleClosePopover();
    push(path);
  };
  const handleOnClick = (id: string) => {
    fetchStoresByGroupId(id);
    handleClosePopover();
  };

  return (
    <>
      <IconButtonAnimate
        onClick={handleOpenPopover}
        sx={{
          p: 0,
          ...(openPopover && {
            '&:before': {
              zIndex: 1,
              content: "''",
              width: '100%',
              height: '100%',
              borderRadius: '50%',
              position: 'absolute',
              bgcolor: (theme) => alpha(theme.palette.grey[900], 0.8),
            },
          }),
        }}
      >
        <CustomAvatar src={selectedGroup?.avatarUrl} alt={user?.displayName} name={user?.displayName} />
      </IconButtonAnimate>
      <MenuPopover open={openPopover} onClose={handleClosePopover} sx={{ width: 250, p: 0 }}>
        <Box sx={{ my: 1.5, px: 2.5 }}>
          <Typography variant="subtitle2" noWrap>
            {user?.displayName}
          </Typography>

          <Typography variant="body2" sx={{ color: 'text.secondary' }} noWrap>
            {user?.email}
          </Typography>
        </Box>

        <Divider sx={{ borderStyle: 'dashed' }} />

        <Stack sx={{ p: 1 }}>
          <MenuItem>
            <TextField
              sx={{
                '& .MuiOutlinedInput-root': {
                  height: '40px',
                },
              }}
              placeholder="Search Store"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Iconify icon="iconamoon:search-light" />
                  </InputAdornment>
                ),
              }}
            />
          </MenuItem>
          {userProfile.groups.map((group: any) => (
            <MenuItem
              selected={group?.id === selectedGroup?.id}
              value={group?.id}
              key={group.id}
              sx={{ fontSize: '14px' }}
              onClick={() => {
                handleOnClick(group?.id);
                setSelectedSoreIcon(group?.avatarUrl);
              }}
            >
              <ListItemIcon>
                <CustomAvatar src={group.avatarUrl} />
              </ListItemIcon>
              <Typography noWrap>{group.businessName}</Typography>
            </MenuItem>
          ))}
          <MenuItem sx={{ fontSize: '14px' }}>
            <ListItemIcon>
              <Iconify icon="ic:outline-plus" />
            </ListItemIcon>
            <Typography noWrap>Add Group</Typography>
          </MenuItem>
        </Stack>
        <Divider sx={{ borderStyle: 'dashed' }} />

        <MenuItem onClick={handleLogout} sx={{ m: 1 }}>
          Logout
        </MenuItem>
      </MenuPopover>
    </>
  );
}
