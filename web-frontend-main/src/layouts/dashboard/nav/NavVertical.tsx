import { useEffect } from 'react';
// next
import { useRouter } from 'next/router';
// @mui
import { Box, Stack, Drawer, useMediaQuery } from '@mui/material';
import { useTheme, alpha } from '@mui/material/styles';

// hooks
import useResponsive from '../../../hooks/useResponsive';
// config
import { NAV } from '../../../config-global';
// components
 import Scrollbar from '../../../components/scrollbar';
import { NavSectionVertical } from '../../../components/nav-section';
//
import navConfig from './config-navigation';
 import NavAccount from './NavAccount';
 import LanguagePopover from '../header/LanguagePopover';

// ----------------------------------------------------------------------

type Props = {
  openNav: boolean;
  onCloseNav: VoidFunction;
};

export default function NavVertical({ openNav, onCloseNav }: Props) {
  const theme = useTheme();
  const { pathname } = useRouter();
  const matches = useMediaQuery(theme.breakpoints.up('sm'));

  const isDesktop = useResponsive('up', 'lg');

  useEffect(() => {
    if (openNav) {
      onCloseNav();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const renderContent = (
    <Scrollbar
      sx={{
        height: 1,
        '& .simplebar-content': {
          height: 1,
          display: 'flex',
          flexDirection: 'column',
        },
      }}
    >
      <Stack
        spacing={3}
        sx={{
          pt: 3,
          pb: 2,
          px: 4.5,
          mb: 2.5,
          flexShrink: 0,
        }}
      >
        {/* <Logo /> */}
        {matches ? (
          <Box component="img" src="/logo/RulrrBlackLogo.png" sx={{ width: '100px' }} />
        ) : (
          <Box component="img" src="/logo/Favicon.png" sx={{ width: '30px' }} />
        )}
      </Stack>

      <NavSectionVertical data={navConfig} />

      <Box sx={{ flexGrow: { xs: 1, sx: 1, md: 1, lg: 1 } }} />

      <Box p={2}>
        <LanguagePopover />
        <NavAccount />
      </Box>
      {/* <NavDocs /> */}
    </Scrollbar>
  );

  return (
    <Box
      component="nav"
      sx={{
        bgcolor: alpha('#F0FCFE', 0.3),
        flexShrink: { xs: 0, sm: 0, md: 0, lg: 0 },
        width: { lg: NAV.W_DASHBOARD },
      }}
    >
      {/* <NavToggleButton /> */}

      {isDesktop ? (
        <Drawer
          open
          variant="permanent"
          PaperProps={{
            sx: {
              zIndex: 0,
              width: NAV.W_DASHBOARD,
              bgcolor: alpha('#F0FCFE', 0.3),
              borderRightStyle: 'dashed',
            },
          }}
        >
          {renderContent}
        </Drawer>
      ) : (
        <Drawer
          open={openNav}
          onClose={onCloseNav}
          ModalProps={{
            keepMounted: true,
          }}
          PaperProps={{
            sx: {
              flexGrow: 1,
              bgcolor: '#F0FCFE',
              width: NAV.W_DASHBOARD,
            },
          }}
        >
          {renderContent}
        </Drawer>
      )}
    </Box>
  );
}
