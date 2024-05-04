import { useState, MouseEvent } from 'react';
import {
  Box,
  Card,
  Stack,
  IconButton,
  MenuItem,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  Grid,
} from '@mui/material';
import TextMaxLine from 'src/components/text-max-line';
import Iconify from 'src/components/iconify';
import MenuPopover from 'src/components/menu-popover';
import ConfirmDialog from 'src/components/confirm-dialog';

export default function SharedAssets({ settingsContent }: any) {
  const [openPopover, setOpenPopover] = useState<HTMLElement | null>(null);
  const [openConfirm, setOpenConfirm] = useState(false);
  const [open, setOpen] = useState(false);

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

  const handleClickOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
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
            <Typography variant="h6">{settingsContent?.tabThreeContentHeading}</Typography>
            <Typography variant="body2">{settingsContent?.tabThreeContentDescription}</Typography>
          </Box>
          <Box>
            <IconButton sx={{ display: { xs: 'inline', lg: 'none' } }}>
              <Iconify icon="material-symbols:filter-list-rounded" />
            </IconButton>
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
          <Box sx={{ display: 'flex' }}>
            <Box>
              <IconButton sx={{ display: { xs: 'none', lg: 'inline' } }}>
                <Iconify icon="material-symbols:filter-list-rounded" />
              </IconButton>
            </Box>
            <Box sx={{ width: { xs: '300px', sm: '400px', md: '500px', lg: 'unset' } }}>
              <Button sx={{ width: { xs: '100%' } }} variant="contained" onClick={handleClickOpen}>
                <Iconify icon="material-symbols:add-rounded" width="20px" />
                {settingsContent?.tabThreeContentButtonText}
              </Button>
            </Box>
          </Box>
        </Grid>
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
          <Stack
            direction="row"
            alignItems="center"
            sx={{ top: 8, right: 8, position: 'absolute' }}
          >
            <IconButton onClick={handleOpenPopover}>
              <Iconify icon="eva:more-vertical-fill" />
            </IconButton>
          </Stack>

          <Box
            component="img"
            src="https://api-dev-minimal-v4.vercel.app/assets/images/avatars/avatar_2.jpg"
            sx={{ width: 40, height: 40, borderRadius: '50%' }}
          />

          <TextMaxLine variant="h6" sx={{ mt: 1, mb: 0.5 }}>
            Hut 5th Avenue
          </TextMaxLine>

          <Stack
            direction="row"
            alignItems="center"
            spacing={0.75}
            sx={{ typography: 'caption', color: 'text.disabled' }}
          >
            <Box>Address ZIP </Box>

            <Box sx={{ width: 2, height: 2, borderRadius: '50%', bgcolor: 'currentColor' }} />

            <Box> 12,335 Customers </Box>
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
          <Stack
            direction="row"
            alignItems="center"
            sx={{ top: 8, right: 8, position: 'absolute' }}
          >
            <IconButton onClick={handleOpenPopover}>
              <Iconify icon="eva:more-vertical-fill" />
            </IconButton>
          </Stack>

          <Box
            component="img"
            src="https://api-dev-minimal-v4.vercel.app/assets/images/avatars/avatar_3.jpg"
            sx={{ width: 40, height: 40, borderRadius: '50%' }}
          />

          <TextMaxLine variant="h6" sx={{ mt: 1, mb: 0.5 }}>
            Hut 5th Avenue
          </TextMaxLine>

          <Stack
            direction="row"
            alignItems="center"
            spacing={0.75}
            sx={{ typography: 'caption', color: 'text.disabled' }}
          >
            <Box>Address ZIP </Box>

            <Box sx={{ width: 2, height: 2, borderRadius: '50%', bgcolor: 'currentColor' }} />

            <Box> 12,335 Customers </Box>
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
          <Stack
            direction="row"
            alignItems="center"
            sx={{ top: 8, right: 8, position: 'absolute' }}
          >
            <IconButton onClick={handleOpenPopover}>
              <Iconify icon="eva:more-vertical-fill" />
            </IconButton>
          </Stack>

          <Box
            component="img"
            src="https://api-dev-minimal-v4.vercel.app/assets/images/avatars/avatar_4.jpg"
            sx={{ width: 40, height: 40, borderRadius: '50%' }}
          />

          <TextMaxLine variant="h6" sx={{ mt: 1, mb: 0.5 }}>
            Hut 5th Avenue
          </TextMaxLine>

          <Stack
            direction="row"
            alignItems="center"
            spacing={0.75}
            sx={{ typography: 'caption', color: 'text.disabled' }}
          >
            <Box>Address ZIP </Box>

            <Box sx={{ width: 2, height: 2, borderRadius: '50%', bgcolor: 'currentColor' }} />

            <Box> 12,335 Customers </Box>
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
              handleClosePopover();
            }}
          >
            <Iconify icon="eva:edit-fill" />
            Edit
          </MenuItem>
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

      <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
        <Box sx={{ px: 7 }}>
          <DialogTitle textAlign="center">Share Access with</DialogTitle>
          <DialogContent sx={{ my: 5 }}>
            <Box sx={{ my: '5px' }}>
              <TextField
                id="name"
                label="Email Address"
                type="email"
                fullWidth
                variant="outlined"
              />
            </Box>
            <Box sx={{ my: '5px' }}>
              <TextField
                id="name"
                label="Email Address"
                type="email"
                fullWidth
                variant="outlined"
              />
            </Box>
            <Box sx={{ my: '5px' }}>
              <TextField
                id="name"
                label="Email Address"
                type="email"
                fullWidth
                variant="outlined"
              />
            </Box>
            <Box sx={{ my: '5px' }}>
              <Button variant="contained" fullWidth onClick={handleClose}>
                Share
              </Button>
            </Box>
          </DialogContent>
        </Box>
      </Dialog>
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
