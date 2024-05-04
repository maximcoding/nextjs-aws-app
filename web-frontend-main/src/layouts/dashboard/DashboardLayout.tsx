import { useState } from 'react';
// @mui
import { Box } from '@mui/material';
// hooks
// import AuthGuard from '@/src/auth/guards/AuthGuard';
import useResponsive from '../../hooks/useResponsive';
// auth
// components
import { useSettingsContext } from '../../components/settings';
//
import Main from './Main';
import Header from './header';
import NavMini from './nav/NavMini';
import NavVertical from './nav/NavVertical';
import NavHorizontal from './nav/NavHorizontal';

// ----------------------------------------------------------------------

type Props = {
  pageName?: String | undefined;
  children?: React.ReactNode;
};

export default function DashboardLayout({ children, pageName }: Props) {
  const { themeLayout } = useSettingsContext();

  const isDesktop = useResponsive('up', 'lg');

  const [open, setOpen] = useState(false);

  const isNavHorizontal = themeLayout === 'horizontal';

  const isNavMini = themeLayout === 'mini';

  const handleOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const renderNavVertical = <NavVertical openNav={open} onCloseNav={handleClose} />;

  if (isNavHorizontal) {
    return (
      <>
        <Header onOpenNav={handleOpen} pageName={pageName} />

        {isDesktop ? <NavHorizontal /> : renderNavVertical}

        <Main>{children}</Main>
      </>
    );
  }
  if (isNavMini) {
    return (
      <>
        <Header onOpenNav={handleOpen} pageName={pageName} />

        <Box
          sx={{
            display: { lg: 'flex' },
            minHeight: { lg: 1 },
          }}
        >
          {isDesktop ? <NavMini /> : renderNavVertical}

          <Main>{children}</Main>
        </Box>
      </>
    );
  }
  return (
    <>
      <Header onOpenNav={handleOpen} pageName={pageName} />
      <Box
        sx={{
          display: { lg: 'flex' },
          minHeight: { lg: 1 },
        }}
      >
        {renderNavVertical}
        <Main>{children}</Main>
      </Box>
    </>
  );
}
