import { useState } from 'react';
import NextLink from 'next/link';
import { AssetResponse } from 'src/contentful';
// @mui
import { Stack, Typography, Link } from '@mui/material';
// layouts
import LoginLayout from '../../layouts/login';
// routes
import { PATH_AUTH } from '../../routes/paths';
//
import AuthRegisterForm from './AuthRegisterForm';

// ----------------------------------------------------------------------

export default function Register({ data }: any) {
  const [asset] = useState<AssetResponse | undefined>();
  // const assetId = data?.fields?.leftSectionMedia?.sys?.id;

  // React.useEffect(() => {
  //   const fetchAsset = async () => {
  //     const assetResponse = await contentfulClient.getAsset(assetId);
  //     if (assetResponse) {
  //       setAsset(assetResponse);
  //     }
  //   };
  //   fetchAsset();
  // }, [assetId]);

  return (
    <LoginLayout title={data?.fields?.leftSectionTitle} illustration={asset?.fields?.file?.url}>
      <Stack spacing={2} sx={{ mb: 5, position: 'relative' }}>
        <Typography variant="h4">{data?.fields?.registerFormTitle}</Typography>

        <Stack direction="row" spacing={0.5}>
          <Typography variant="body2">{data?.fields?.registerFormDescription}</Typography>

          <Link component={NextLink} href={PATH_AUTH.login} variant="subtitle2" prefetch={false}>
            Sign in
          </Link>
        </Stack>
      </Stack>
      <AuthRegisterForm labels={data} />

      {/* <Typography
        component="div"
        sx={{ color: 'text.secondary', mt: 3, typography: 'caption', textAlign: 'center' }}
      >
        {'By signing up, I agree to '}
        <Link underline="always" color="text.primary">
          Terms of Service
        </Link>
        {' and '}
        <Link underline="always" color="text.primary">
          Privacy Policy
        </Link>
        .
      </Typography> */}

      {/* <AuthWithSocial /> */}
    </LoginLayout>
  );
}
