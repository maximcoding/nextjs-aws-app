import Head from 'next/head';
import NextLink from 'next/link';
import dynamic from 'next/dynamic';
import { Link, Typography } from '@mui/material';
import { contentfulClient, EntryResponse } from 'src/contentful';
import { useAuthContext } from '@/src/hooks/useAuthContext.hook';
import { PATH_AUTH, PATH_DASHBOARD } from '../../routes/paths';
import Iconify from '../../components/iconify';
import { PasswordIcon } from '../../assets/icons';

const CompactLayout = dynamic(() => import('../../layouts/compact'));
const AuthResetPasswordForm = dynamic(() => import('../../sections/auth/AuthResetPasswordForm'));

ResetPasswordPage.getLayout = (page: React.ReactElement) => <CompactLayout>{page}</CompactLayout>;

// ----------------------------------------------------------------------

export type ResetPasswordStaticProps = {
  content?: EntryResponse;
};

export const getStaticProps: () => Promise<{
  props: { content: EntryResponse | null };
}> = async () => {
  const content = await contentfulClient.getEntry('11hCyIs0yrSi7ItTFznbI0');
  return { props: { content } };
};

export default function ResetPasswordPage({ content }: ResetPasswordStaticProps) {
  const { isAuthenticated } = useAuthContext();

  return (
    <>
      <Head>
        <title>{content?.fields?.pageTitle}</title>
      </Head>

      <PasswordIcon sx={{ mb: 5, height: 96 }} />

      <Typography variant="h3" paragraph>
        {content?.fields?.title}
      </Typography>

      <Typography sx={{ color: 'text.secondary', mb: 5 }}>
        {content?.fields?.description}
      </Typography>

      <AuthResetPasswordForm label={content} />

      <Link
        prefetch={false}
        component={NextLink}
        href={isAuthenticated ? PATH_DASHBOARD.root : PATH_AUTH.login}
        color="inherit"
        variant="subtitle2"
        sx={{
          mt: 3,
          mx: 'auto',
          alignItems: 'center',
          display: 'inline-flex',
        }}
      >
        {!isAuthenticated && <Iconify icon="eva:chevron-left-fill" width={16} />}
        {isAuthenticated ? content?.fields?.goToDashboard : content?.fields?.backButtonText}
      </Link>
    </>
  );
}
