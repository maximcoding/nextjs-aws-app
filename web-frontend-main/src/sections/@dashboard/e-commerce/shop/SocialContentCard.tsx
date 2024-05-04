import { Box, Card, Stack, Typography, Button } from '@mui/material';

// @types
import { SocialContent } from '@/src/types/api';
import { IProduct } from '../../../../@types/product';
// components
import Iconify from '../../../../components/iconify';
import Image from '../../../../components/image';

// ----------------------------------------------------------------------

type Props = {
  socialContent: SocialContent;
  clickCallback: Function;
  isSelected?: boolean;
};

export default function SocialContentCard({ socialContent, clickCallback, isSelected }: Props) {
  return (
    <Card
      sx={{
        cursor: 'pointer',
        border: '2px solid white',
        opacity: !isSelected ? 0.7 : 1,
        boxSizing: 'content-box',
        borderColor: isSelected ? '#3fd3f1' : 'white',
        '.add-cart-btn': { opacity: 1 },
      }}
      onClick={() => clickCallback()}
    >
      <Box sx={{ position: 'relative', p: 1 }}>
        <Button
          size="large"
          className="add-cart-btn"
          sx={{
            left: 5,
            bottom: 5,
            zIndex: 9,
            opacity: 0,
            position: 'absolute',
            bgcolor: 'transparent',
            '&:hover': {
              background: 'transparent',
            },
            transition: (theme) =>
              theme.transitions.create('all', {
                easing: theme.transitions.easing.easeInOut,
                duration: theme.transitions.duration.shorter,
              }),
          }}
        >
          <Iconify
            icon={socialContent.image === 'facebook' ? 'logos:facebook' : 'skill-icons:instagram'}
            sx={{ width: '24px', height: '24px' }}
          />
        </Button>

        <Image
          alt={socialContent.id}
          src={socialContent.image}
          ratio="1/1"
          sx={{
            borderRadius: 1.5,
            position: 'relative',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background:
                'linear-gradient(10deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.3) 50%, rgba(0,0,0,0) 100%)',
              zIndex: 1,
            },
            '& img': {
              position: 'relative',
              zIndex: 2,
            },
          }}
        />
      </Box>

      <Stack spacing={2.5} sx={{ p: 3 }}>
        <Typography color="inherit" variant="subtitle2" textAlign="center">
          {socialContent.message}
        </Typography>
      </Stack>
    </Card>
  );
}
