import { Typography, Stack, Box } from '@mui/material';
import { StyledRoot, StyledSectionBg, StyledSection, StyledContent } from './styles';

type Props = {
  title?: string;
  illustration?: string;
  children: React.ReactNode;
};

export default function LoginLayout({ children, illustration, title }: Props) {
  // const theme = useTheme();
  // const matches = useMediaQuery(theme.breakpoints.up('sm'));
  return (
    <StyledRoot>
      {/* {matches ? (
        <Box
          component="img"
          src="/logo/Favicon.png"
          width="2%"
          sx={{
            zIndex: 9,
            position: 'absolute',
            mt: { xs: 1.5, md: 5 },
            ml: { xs: 2, md: 5 },
          }}
        />
      ) : ( */}
      <Box
        maxWidth="unset"
        component="img"
        sx={{
          width: '100px',
          zIndex: 9,
          position: 'absolute',
          mt: { xs: 1.5, md: 5 },
          ml: { xs: 2, md: 5 },
        }}
        src="/logo/RulrrBlackLogo.png"
      />
      {/* )} */}

      <StyledSection>
        <Typography
          fontSize="48px"
          fontWeight="bolder"
          sx={{ mb: 10, maxWidth: 580, textAlign: 'center' }}
        >
          {title}
        </Typography>

        {/* <Image
          disabledEffect
          visibleByDefault
          alt="auth"
          src={illustration}
          sx={{ maxWidth: 720 }}
        /> */}

        <StyledSectionBg />
      </StyledSection>

      <StyledContent>
        <Stack sx={{ width: 1 }}> {children} </Stack>
      </StyledContent>
    </StyledRoot>
  );
}
