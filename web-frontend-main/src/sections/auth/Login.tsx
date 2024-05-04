import { useState } from 'react';
import NextLink from 'next/link';
import dynamic from 'next/dynamic';
import { Stack, Typography, Link } from '@mui/material';
import { AssetResponse } from 'src/contentful';
import LoginLayout from '../../layouts/login';
import { PATH_AUTH } from '../../routes/paths';

const AuthLoginForm = dynamic(() => import('./AuthLoginForm'));

export default function Login({ content }: any) {
  const [asset] = useState<AssetResponse | undefined>();
  // const assetId = content?.fields?.leftSectionMedia?.sys?.id;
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
    <LoginLayout title={content?.fields?.leftSectionTitle} illustration={asset?.fields?.file?.url}>
      <Stack spacing={2} sx={{ mb: 5, position: 'relative' }}>
        <Typography variant="h4">{content?.fields?.LoginFormTitle} </Typography>

        <Stack direction="row" spacing={0.5}>
          <Typography variant="body2">{content?.fields?.loginFormDescription}</Typography>

          <Link component={NextLink} href={PATH_AUTH.register} variant="subtitle2" prefetch={false}>
            Create an account
          </Link>
        </Stack>
      </Stack>
      <AuthLoginForm labels={content} />
      {/* <AuthWithSocial /> */}
    </LoginLayout>
  );
}
