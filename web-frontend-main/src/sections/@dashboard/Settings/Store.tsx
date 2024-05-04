import { useState, MouseEvent, useEffect } from 'react';
import {
  Grid,
  Box,
  Card,
  Stack,
  IconButton,
  MenuItem,
  Divider,
  Typography,
  Button,
  Avatar,
} from '@mui/material';
import TextMaxLine from 'src/components/text-max-line';
import Iconify from 'src/components/iconify';
import MenuPopover from 'src/components/menu-popover';
import ConfirmDialog from 'src/components/confirm-dialog';
import { useUserProfileContext } from '@/src/hooks/useUserProfileContext.hook';
import stringAvatar from '@/src/utils/stringAvatar';

export default function Store({ settingsContent }: any) {
  const {
    stores,
    isStoresLoaded,
    isUserProfileLoaded,
    fetchUserProfile,
    selectedGroup,
    fetchStoresByGroupId,
  } = useUserProfileContext();

  const [openPopover, setOpenPopover] = useState<HTMLElement | null>(null);
  const [openConfirm, setOpenConfirm] = useState(false);

  const handleOpenPopover = (event: MouseEvent<HTMLElement>) => {
    setOpenPopover(event.currentTarget);
  };

  const handleClosePopover = () => {
    setOpenPopover(null);
  };
  const handleOpenConfirm = () => {
    setOpenConfirm(true);
  };

  const handleCloseConfirm = () => {
    setOpenConfirm(false);
  };

  useEffect(() => {
    if (isUserProfileLoaded) {
      return;
    }
    fetchUserProfile();
  }, [isUserProfileLoaded, fetchUserProfile]);

  useEffect(() => {
    if (isStoresLoaded || !selectedGroup) {
      return;
    }
    fetchStoresByGroupId(selectedGroup.id);
  }, [selectedGroup, isStoresLoaded, fetchStoresByGroupId]);

  return (
    <>
      <Grid container display="flex" justifyContent="space-between" sx={{ my: 5 }}>
        <Grid
          item
          lg={6}
          xs={12}
          mb="20px"
          sx={{
            display: 'flex',
            justifyContent: {
              xs: 'center',
              sm: 'center',
              md: 'center',
              lg: 'start',
            },
          }}
        >
          <Box textAlign={{ xs: 'center', lg: 'left' }}>
            <Typography variant="h6">{settingsContent?.tabOneContentHeading}</Typography>
            <Typography variant="body2">{settingsContent?.tabOneContentDescription}</Typography>
          </Box>
        </Grid>
        <Grid
          item
          md={6}
          xs={12}
          sx={{
            display: 'flex',
            justifyContent: { xs: 'center', sm: 'center', md: 'center', lg: 'end' },
            mx: 'auto',
          }}
        >
          <Box sx={{ width: { xs: '500px', lg: 'unset' } }}>
            <Button variant="contained" fullWidth>
              <Iconify icon="material-symbols:add" /> {settingsContent?.tabOneContentButtonText}
            </Button>
          </Box>
        </Grid>
      </Grid>
      <Box
        gap={3}
        display="grid"
        gridTemplateColumns={{
          xs: 'repeat(1, 1fr)',
          sm: 'repeat(2, 1fr)',
          md: 'repeat(4, 1fr)',
        }}
      >
        {isStoresLoaded ? (
          <>
            {stores.map((store, index) => {
              return (
                <Card
                  key={index}
                  sx={{
                    p: 2.5,

                    boxShadow: 0,
                    bgcolor: 'background.default',
                    border: (theme) => `solid 1px ${theme.palette.divider}`,
                  }}
                >
                  <Stack
                    direction="row"
                    alignItems="center"
                    sx={{ top: 8, right: 8, position: 'absolute' }}
                  >
                    <IconButton onClick={handleOpenPopover}>
                      <Iconify icon="eva:more-vertical-fill" />
                    </IconButton>
                  </Stack>

                  <Avatar {...stringAvatar(store.name)} />

                  <TextMaxLine variant="h6" sx={{ mt: 1, mb: 0.5 }}>
                    {store.name}
                  </TextMaxLine>

                  <Stack
                    direction="row"
                    alignItems="center"
                    spacing={0.75}
                    sx={{ typography: 'caption', color: 'text.disabled' }}
                  >
                    <Box>{store?.address?.addressLine ? store?.address?.addressLine : '----'} </Box>
                  </Stack>
                </Card>
              );
            })}
          </>
        ) : (
          'Loading'
        )}

        <MenuPopover
          open={openPopover}
          onClose={handleClosePopover}
          arrow="right-top"
          sx={{ width: 160 }}
        >
          <MenuItem
            onClick={() => {
              handleOpenConfirm();
            }}
            sx={{ color: 'error.main' }}
          >
            <Iconify icon="eva:trash-2-outline" />
            Delete
          </MenuItem>
        </MenuPopover>
        <ConfirmDialog
          open={openConfirm}
          onClose={handleCloseConfirm}
          title="Delete"
          content="Are you sure want to delete?"
          action={
            <Button variant="contained" color="error">
              Delete
            </Button>
          }
        />
      </Box>
    </>
  );
}
