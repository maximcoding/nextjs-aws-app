import { useState, MouseEvent } from 'react';
import { Grid, Box, Card, Stack, IconButton, MenuItem, Typography, Button } from '@mui/material';
import TextMaxLine from 'src/components/text-max-line';
import Iconify from 'src/components/iconify';
import MenuPopover from 'src/components/menu-popover';
import ConfirmDialog from 'src/components/confirm-dialog';

export default function SocialAccount({ settingsContent }: any) {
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
            <Typography variant="h6">{settingsContent?.tabTwoContentHeading}</Typography>
            <Typography variant="body2">{settingsContent?.tabTwoContentDescription}</Typography>
          </Box>
        </Grid>
        {/* <Grid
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
              <Iconify icon="material-symbols:add" />
              {settingsContent?.tabTwoContentButtonText}
            </Button>
          </Box>
        </Grid> */}
      </Grid>
      <Box
        gap={3}
        display="grid"
        gridTemplateColumns={{
          xs: 'repeat(1, 1fr)',
          sm: 'repeat(2, 1fr)',
          md: 'repeat(3, 1fr)',
        }}
      >
        <Card
          sx={{
            p: 2.5,

            boxShadow: 0,
            bgcolor: 'background.default',
            border: (theme) => `solid 1px ${theme.palette.divider}`,
          }}
        >
          {/* <Stack
            direction="row"
            alignItems="center"
            sx={{ top: 8, right: 8, position: 'absolute' }}
          >
            <IconButton onClick={handleOpenPopover}>
              <Iconify icon="eva:more-vertical-fill" />
            </IconButton>
          </Stack> */}

          <Box
            component="img"
            src="https://upload.wikimedia.org/wikipedia/commons/thumb/b/b8/2021_Facebook_icon.svg/2048px-2021_Facebook_icon.svg.png "
            sx={{ width: 40, height: 40 }}
          />

          <TextMaxLine variant="h6" sx={{ mt: 1, mb: 0.5 }}>
         Facebook
          </TextMaxLine>

          <Stack
            direction="row"
            alignItems="center"
            spacing={0.75}
            sx={{ typography: 'caption', color: 'text.disabled' }}
          >
            
          </Stack>
        </Card>
        <Card
          sx={{
            p: 2.5,

            boxShadow: 0,
            bgcolor: 'background.default',
            border: (theme) => `solid 1px ${theme.palette.divider}`,
          }}
        >
          

          <Box
            component="img"
            src="https://upload.wikimedia.org/wikipedia/commons/thumb/5/58/Instagram-Icon.png/1200px-Instagram-Icon.png"
            sx={{ width: 40, height: 40 }}
          />

          <TextMaxLine variant="h6" sx={{ mt: 1, mb: 0.5 }}>
            Instagram
          </TextMaxLine>

          <Stack
            direction="row"
            alignItems="center"
            spacing={0.75}
            sx={{ typography: 'caption', color: 'text.disabled' }}
          >
            
          </Stack>
        </Card>

        <Card
          sx={{
            p: 2.5,

            boxShadow: 0,
            bgcolor: 'background.default',
            border: (theme) => `solid 1px ${theme.palette.divider}`,
          }}
        >
          

          <Box
            component="img"
            src="https://static.vecteezy.com/system/resources/previews/002/557/421/original/tiktok-logo-black-mobile-social-media-icon-free-vector.jpg"
            sx={{ width: 40, height: 40 }}
          />

          <TextMaxLine variant="h6" sx={{ mt: 1, mb: 0.5 }}>
           Tiktok
          </TextMaxLine>

          <Stack
            direction="row"
            alignItems="center"
            spacing={0.75}
            sx={{ typography: 'caption', color: 'text.disabled' }}
          >
             
          </Stack>
        </Card>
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
      </Box>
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
    </>
  );
}
