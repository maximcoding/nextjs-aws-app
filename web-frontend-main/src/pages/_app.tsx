// scroll bar
import 'simplebar-react/dist/simplebar.min.css';

// // slick-carousel
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
//
// // lazy image
import 'react-lazy-load-image-component/src/effects/blur.css';

// react-input-field-2
import 'react-phone-input-2/lib/material.css';

import { ReactElement, ReactNode, useEffect } from 'react';
import { CacheProvider, EmotionCache } from '@emotion/react';
// next
import Script from 'next/script';
import { useRouter } from 'next/router';
import { NextPage } from 'next';
import Head from 'next/head';
import dynamic from 'next/dynamic';
import { AppProps } from 'next/app';

// @mui
// import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
// utils
import createEmotionCache from '../utils/createEmotionCache';
// theme

// import ThemeProvider from '../theme';
// import { StyledChart } from '../components/chart';
// import ProgressBar from '../components/progress-bar';
// import SnackbarProvider from '../components/snackbar';
// import { MotionLazyContainer } from '../components/animate';
// import { AuthProvider } from '../context/AuthContext';

import '../styles/globals.css';

const LocalizationProvider = dynamic(() =>
  import('@mui/x-date-pickers').then((mod) => mod.LocalizationProvider)
);
const ThemeProvider = dynamic(() => import('../theme'));
const StyledChart = dynamic(() => import('../components/chart').then((mod) => mod.StyledChart));
const ProgressBar = dynamic(() => import('../components/progress-bar'));
const SnackbarProvider = dynamic(() => import('../components/snackbar'));
const AuthProvider = dynamic(() =>
  import('../context/auth.context').then((mod) => mod.AuthProvider)
);
const MotionLazyContainer = dynamic(() =>
  import('../components/animate').then((mod) => mod.MotionLazyContainer)
);
const clientSideEmotionCache = createEmotionCache();

type NextPageWithLayout = NextPage & {
  getLayout?: (page: ReactElement) => ReactNode;
  requireAuth?: boolean;
};

interface MyAppProps extends AppProps {
  emotionCache?: EmotionCache;
  Component: NextPageWithLayout;
}

export default function MyApp(props: MyAppProps) {
  const { Component, pageProps, emotionCache = clientSideEmotionCache } = props;

  const router = useRouter();

  useEffect(() => {
    const mainDataLayer = {
      pageTypeName: pageProps.page || null,
      url: router.pathname,
    };

    gtmVirtualPageView(mainDataLayer);
  }, [pageProps, router.pathname]);

  const getLayout = Component.getLayout ?? ((page) => page);

  return (
    <CacheProvider value={emotionCache}>
      <Head>
        <meta name="viewport" content="initial-scale=1, width=device-width" />
      </Head>
      <LocalizationProvider dateAdapter={AdapterDateFns}>
        <AuthProvider>
          {/* <SettingsProvider> */}
          <MotionLazyContainer>
            <ThemeProvider>
              {/* <ThemeSettings> */}
              <SnackbarProvider>
                <StyledChart />
                <ProgressBar />
                <Script
                  id="gtag-base"
                  strategy="afterInteractive"
                  dangerouslySetInnerHTML={{
                    __html: `
            (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer', '${process.env.NEXT_PUBLIC_GOOGLE_TAG}');
          `,
                  }}
                />
                {getLayout(<Component {...pageProps} />)}
              </SnackbarProvider>
              {/* </ThemeSettings> */}
            </ThemeProvider>
          </MotionLazyContainer>
        </AuthProvider>
      </LocalizationProvider>
    </CacheProvider>
  );
}

declare global {
  interface Window {
    dataLayer?: any;
  }
}
export const gtmVirtualPageView = (rest: { pageTypeName: any; url: string }) => {
  window.dataLayer?.push({
    event: 'pageview',
    ...rest,
  });
};
