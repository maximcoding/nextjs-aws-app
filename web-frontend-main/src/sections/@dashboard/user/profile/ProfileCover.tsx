import { styled } from '@mui/material/styles';
import { Box, Typography } from '@mui/material';
import { IUserProfileCover } from '@/src/@types/user';
import { useAuthContext } from '@/src/hooks/useAuthContext.hook';
import Image from '../../../../components/image';
import { CustomAvatar } from '../../../../components/custom-avatar';
import { useUserProfileContext } from '@/src/hooks/useUserProfileContext.hook';

const StyledRoot = styled('div')(({ theme }) => ({
  // '&:before': {
  //   ...bgBlur({
  //     color: theme.palette.primary.darker,
  //   }),
  //   top: 0,
  //   zIndex: 9,
  //   content: "''",
  //   width: '100%',
  //   height: '100%',
  //   position: 'absolute',
  // },
}));

const StyledInfo = styled('div')(({ theme }) => ({
  left: 0,
  right: 0,
  zIndex: 99,
  position: 'absolute',
  marginTop: theme.spacing(5),
  [theme.breakpoints.up('md')]: {
    right: 'auto',
    display: 'flex',
    alignItems: 'center',
    left: theme.spacing(3),
    bottom: theme.spacing(3),
  },
}));

export default function ProfileCover({ name, role, cover }: IUserProfileCover) {
  const { user } = useAuthContext();
  const { userProfile, selectedGroup } = useUserProfileContext();

  return (
    <StyledRoot>
      <StyledInfo>
        <CustomAvatar
          src={selectedGroup?.avatarUrl}
          alt={selectedGroup?.businessName}
          name={selectedGroup?.businessName}
          sx={{
            mx: 'auto',
            borderWidth: 2,
            borderStyle: 'solid',
            borderColor: 'common.white',
            width: { xs: 80, md: 128 },
            height: { xs: 80, md: 128 },
          }}
        />

        <Box
          sx={{
            ml: { md: 3 },
            mt: { xs: 1, md: 0 },
            color: 'common.white',
            textAlign: { xs: 'center', md: 'left' },
          }}
        >
          <Typography variant="h4">{selectedGroup?.businessName}</Typography>
        </Box>
      </StyledInfo>

      <Image
        alt="cover"
        src="/assets/images/profile/settingProfile.png"
        sx={{
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          position: 'absolute',
        }}
      />
    </StyledRoot>
  );
}
