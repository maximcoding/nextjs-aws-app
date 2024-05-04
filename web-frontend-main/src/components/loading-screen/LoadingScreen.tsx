import { useState, useEffect } from 'react';
import { m } from 'framer-motion';
// @mui
import {   styled } from '@mui/material/styles';
import { Box } from '@mui/material';
//

// ----------------------------------------------------------------------

const StyledRoot = styled('div')(({ theme }) => ({
  right: 0,
  bottom: 0,
  zIndex: 9998,
  width: '100%',
  height: '100%',
  position: 'fixed',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: theme.palette.background.default,
}));

// ----------------------------------------------------------------------

export default function LoadingScreen() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return null;
  }

  return (
    <StyledRoot>
      <m.div
        animate={{
          scale: [1, 0.9, 0.9, 1, 1],
          opacity: [1, 0.48, 0.48, 1, 1],
        }}
        transition={{
          duration: 2,
          ease: 'easeInOut',
          repeatDelay: 1,
          repeat: Infinity,
        }}
      >
        <style jsx>{`
          .ls-logo {
            position: absolute;
            top: -40px;
            left: -40px;
            width: 75px;
            height: 75px;
          }
          .ls-logo-outline {
            stroke: #50d0f2;
            fill: none;
            stroke-linejoin: round;
            stroke-linecap: round;
            stroke-width: 1;
            stroke-miterlimit: 10;
            stroke-dasharray: 800;
            stroke-dashoffset: 0;
            animation-name: draw-outline;
            animation-duration: 1s;
            animation-iteration-count: infinite;
            animation-direction: reverse;
          }
          .ls-logo-fill {
            stroke: #50d0f2;
            fill: none;
            stroke-linejoin: round;
            stroke-linecap: round;
            stroke-width: 30;
            stroke-miterlimit: 10;
            stroke-dasharray: 400;
            stroke-dashoffset: 0;
            animation-name: draw-fill;
            animation-duration: 1s;
            animation-iteration-count: infinite;
            animation-direction: reverse;
          }
          @keyframes draw-outline {
            25% {
              stroke-dashoffset: 840;
            }
          }
          @keyframes draw-fill {
            47% {
              stroke-dashoffset: 420;
            }
          }
        `}</style>
        <svg className="ls-logo" viewBox="0 0 73.7 140">
          <defs>
            <path
              id="logo"
              d="M73.09,43.34h-.04c-2.43-3.82-5.68-7.03-9.5-9.51-.5-.34-1.04-.65-1.58-.95L8.69,.8c-.93-.53-1.93-.8-2.94-.8C3.83,0,1.97,.95,.89,2.67c-.15,.27-.31,.54-.43,.84l-.04,.15c-.27,.65-.42,1.38-.42,2.06V41.35c0,1.95,1.04,3.78,2.74,4.81l20.17,12.1,.27,.19,6.95,4.16-6.95,4.16-.27,.19L2.74,79.08c-1.7,1.03-2.74,2.83-2.74,4.81v35.62c0,.8,.19,1.6,.5,2.33l.08,.11c.97,2.06,3.01,3.28,5.14,3.28,.81,0,1.62-.19,2.39-.54,.19-.08,.39-.19,.58-.3l53.27-32c.54-.34,1.08-.69,1.58-1.03,8.27-5.5,12.9-12.98,12.9-20.89v-15.77c-.04-4.01-1.2-7.98-3.36-11.38m-61.73-5.15V15.54l30.4,18.29,14.29,8.59c1.24,.72,2.4,1.56,3.52,2.48l-18.54,11.15L11.36,38.18Zm53.74,32.3c0,4.35-3.28,8.82-9.04,12.3l-14.26,8.59-30.44,18.33v-22.68l53.74-32.34v15.81Z"
            />
            <clipPath id="clipPathId">
              <use href="#logo" overflow="visible" />
            </clipPath>
          </defs>
          <g />
          <path
            className="ls-logo-outline"
            d="m5.75,1c.84,0,1.67.23,2.42.66l53.31,32.1c.51.29,1.03.6,1.53.92,1.83,1.18,6.12,3.93,9.18,9.17,1.89,3.24,3.01,7,3.25,10.89v15.74c0,7.59-4.42,14.72-12.46,20.06-.49.33-1.02.68-1.53,1l-53.26,31.99c-.14.08-.32.18-.49.26-.66.3-1.32.45-1.98.45-1.8,0-3.46-1.06-4.24-2.71l-.04-.09-.06-.08h-.01c-.25-.63-.38-1.26-.38-1.85v-35.62c0-1.62.84-3.1,2.26-3.95l20.17-12.12.03-.02.03-.02.24-.17,6.92-4.14,1.43-.86-1.43-.86-6.92-4.14-.24-.17-.03-.02-.03-.02L3.26,45.3c-1.39-.84-2.26-2.36-2.26-3.95V5.72c0-.55.12-1.14.34-1.68l.03-.06.02-.06.02-.09c.08-.18.18-.36.28-.55l.06-.1c.87-1.37,2.36-2.18,4-2.18m35.27,56.22l.52-.31,18.54-11.15,1.21-.73-1.09-.9c-1.26-1.04-2.46-1.88-3.64-2.56l-14.29-8.59L11.87,14.68l-1.52-.91v24.82s.3.29.3.29l.09.09.1.06,29.66,17.87.52.31m-30.67,54.24l1.52-.91,30.44-18.33,14.26-8.59c6.05-3.66,9.52-8.45,9.52-13.16v-17.57l-1.52.91L10.83,86.15l-.48.29v25.01M5.75,0C3.83,0,1.97.95.89,2.67c-.15.27-.31.54-.43.84l-.04.15C.15,4.31,0,5.04,0,5.72v35.63C0,43.3,1.04,45.13,2.74,46.16l20.17,12.1.27.19,6.95,4.16-6.95,4.16-.27.19-20.17,12.12C1.04,80.11,0,81.91,0,83.89v35.62C0,120.31.19,121.11.5,121.84l.08.11c.97,2.06,3.01,3.28,5.14,3.28.81,0,1.62-.19,2.39-.54.19-.08.39-.19.58-.3l53.27-32c.54-.34,1.08-.69,1.58-1.03,8.27-5.5,12.9-12.98,12.9-20.89v-15.77c-.16-2.65-.81-6.94-3.39-11.36-3.11-5.34-7.49-8.22-9.5-9.51-.65-.41-1.2-.74-1.58-.95L8.69.8c-.93-.53-1.93-.8-2.94-.8h0Zm35.27,56.05l-29.66-17.87h-.01V15.54l30.4,18.29,14.29,8.59c1.24.72,2.4,1.56,3.52,2.48l-18.54,11.15h0Zm-29.67,53.64v-22.68l53.74-32.34v15.8h0s0,0,0,0c0,4.35-3.28,8.82-9.04,12.3l-14.26,8.59-30.44,18.33h0Z"
          />
          <path
            clipPath="url(#clipPathId)"
            className="ls-logo-fill"
            d="M73.09,43.34h-.04c-2.43-3.82-5.68-7.03-9.5-9.51-.5-.34-1.04-.65-1.58-.95L8.69,.8c-.93-.53-1.93-.8-2.94-.8C3.83,0,1.97,.95,.89,2.67c-.15,.27-.31,.54-.43,.84l-.04,.15c-.27,.65-.42,1.38-.42,2.06V41.35c0,1.95,1.04,3.78,2.74,4.81l20.17,12.1,.27,.19,6.95,4.16-6.95,4.16-.27,.19L2.74,79.08c-1.7,1.03-2.74,2.83-2.74,4.81v35.62c0,.8,.19,1.6,.5,2.33l.08,.11c.97,2.06,3.01,3.28,5.14,3.28,.81,0,1.62-.19,2.39-.54,.19-.08,.39-.19,.58-.3l53.27-32c.54-.34,1.08-.69,1.58-1.03,8.27-5.5,12.9-12.98,12.9-20.89v-15.77c-.04-4.01-1.2-7.98-3.36-11.38m-61.73-5.15V15.54l30.4,18.29,14.29,8.59c1.24,.72,2.4,1.56,3.52,2.48l-18.54,11.15L11.36,38.18Zm53.74,32.3c0,4.35-3.28,8.82-9.04,12.3l-14.26,8.59-30.44,18.33v-22.68l53.74-32.34v15.81Z"
          />
        </svg>
        {/* <Logo disabledLink sx={{ width: 64, height: 64 }} /> */}
      </m.div>

      <Box
        component={m.div}
        // animate={{
        //   scale: [1.6, 1, 1, 1.6, 1.6],
        //   rotate: [270, 0, 0, 270, 270],
        //   opacity: [0.25, 1, 1, 1, 0.25],
        //   borderRadius: ['25%', '25%', '50%', '50%', '25%'],
        // }}
        // transition={{ ease: 'linear', duration: 3.2, repeat: Infinity }}
        // sx={{
        //   width: 100,
        //   height: 100,
        //   position: 'absolute',
        //   border: (theme) => `solid 3px ${alpha(theme.palette.primary.dark, 0.24)}`,
        // }}
      />

      <Box
        component={m.div}
        // animate={{
        //   scale: [1, 1.2, 1.2, 1, 1],
        //   rotate: [0, 270, 270, 0, 0],
        //   opacity: [1, 0.25, 0.25, 0.25, 1],
        //   borderRadius: ['25%', '25%', '50%', '50%', '25%'],
        // }}
        // transition={{
        //   ease: 'linear',
        //   duration: 3.2,
        //   repeat: Infinity,
        // }}
        // sx={{
        //   width: 120,
        //   height: 120,
        //   position: 'absolute',
        //   border: (theme) => `solid 8px ${alpha(theme.palette.primary.dark, 0.24)}`,
        // }}
      />
    </StyledRoot>
  );
}
