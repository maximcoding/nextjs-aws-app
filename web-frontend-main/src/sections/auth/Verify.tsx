import { useEffect, useState } from 'react';
import NextLink from 'next/link';
import { Link, Typography } from '@mui/material';
import { useRouter } from 'next/router';
import { LoadingButton } from '@mui/lab';
import { VerifyPageContent } from '@/src/types/content/verify-page.content';
import { EntryResponse } from '@/src/contentful';
import { appLocalStorage } from '@/src/utils/localStorage';
import { useAuthContext } from '@/src/hooks/useAuthContext.hook';
import { PATH_AUTH, PATH_DASHBOARD } from '../../routes/paths';
import Iconify from '../../components/iconify';
import AuthVerifyCodeForm from './AuthVerifyCodeForm';
import { EmailInboxIcon } from '../../assets/icons';

type VerifyProps = {
  content: VerifyPageContent | EntryResponse | undefined;
};

export default function Verify({ content }: VerifyProps) {
  const { user } = useAuthContext();
  const router = useRouter();
  if (user?.emailVerified) {
    return (
      <>
        <Typography variant="h4" paragraph>
          {content?.fields?.emailAlreadyVerified}
        </Typography>
        <LoadingButton
          color="inherit"
          size="large"
          type="submit"
          variant="contained"
          onClick={() => router.push(PATH_DASHBOARD.root)}
          loading={false}
          sx={{
            px: 10,
            bgcolor: 'primary.main',
            color: (theme) => (theme.palette.mode === 'light' ? 'common.white' : 'grey.800'),
            '&:hover': {
              bgcolor: 'primary.main',
              color: (theme) => (theme.palette.mode === 'light' ? 'common.white' : 'grey.800'),
            },
          }}
        >
          {content?.fields?.goToDashboard}
        </LoadingButton>
        <Typography
          sx={{
            color: 'text.secondary',
            mt: 2,
            mb: 1,
          }}
        >
          {content?.fields?.emailVerifiedSubTitle}
        </Typography>
        <Link
          prefetch={false}
          component={NextLink}
          href={PATH_AUTH.resetPassword}
          color="inherit"
          variant="subtitle2"
          sx={{
            mx: 'auto',
            alignItems: 'center',
          }}
        >
          {content?.fields?.forgotPassword}
        </Link>
      </>
    );
  }
  const emailValue = appLocalStorage.getItem('email');

  const [description, setDescription] = useState('');
  useEffect(() => {
    const regex = /{{email}}/g;
    setDescription(content?.fields?.description?.replace(regex, emailValue));
  }, [setDescription, content, emailValue]);

  return (
    <>
      <EmailInboxIcon sx={{ mb: 5, height: 96 }} />

      <Typography variant="h3" paragraph>
        {content?.fields?.title}
      </Typography>

      <Typography sx={{ color: 'text.secondary', mb: 5 }}>{content && description}</Typography>
      <AuthVerifyCodeForm buttonText={content?.fields?.buttonText} />

      <Link
        prefetch={false}
        component={NextLink}
        href={PATH_AUTH.login}
        color="inherit"
        variant="subtitle2"
        sx={{
          mx: 'auto',
          alignItems: 'center',
          display: 'inline-flex',
        }}
      >
        <Iconify icon="eva:chevron-left-fill" width={16} />
        {content?.fields?.returnToSignIn}
      </Link>
    </>
  );
}
