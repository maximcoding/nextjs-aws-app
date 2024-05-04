import { ReactElement } from 'react';
import Head from 'next/head';
import NextLink from 'next/link';
import { Link, Stack, Typography, Paper } from '@mui/material';
import { styled } from '@mui/material/styles';
import { contentfulClient, EntryResponse } from 'src/contentful';
import CompactLayout from '../../layouts/compact';
import { PATH_AUTH } from '../../routes/paths';
import Iconify from '../../components/iconify';
import AuthNewPasswordForm from '../../sections/auth/AuthNewPasswordForm';
import { SentIcon } from '../../assets/icons';

const Item = styled(Paper)(({ theme }) => ({
  backgroundColor: theme.palette.mode === 'dark' ? '#1A2027' : '#fff',
  ...theme.typography.body2,
  padding: theme.spacing(1),
  textAlign: 'center',
  color: theme.palette.text.secondary,
}));

NewPasswordPage.getLayout = (page: ReactElement) => <CompactLayout>{page}</CompactLayout>;

type NewPasswordPageProps = {
  content?: EntryResponse;
};

export const getStaticProps = async () => {
  const content = await contentfulClient.getEntry('10lRO3xOGX2uKIURQsnru8');
  return { props: { content } };
};

export default function NewPasswordPage({ content }: NewPasswordPageProps) {
  return (
    <>
      <Head>
        <title>{content?.fields?.pageTitle}</title>
      </Head>
      <SentIcon sx={{ mb: 5, height: 96 }} />
      <Typography variant="h3" paragraph>
        {content?.fields?.title}
      </Typography>
      <Typography sx={{ color: 'text.secondary', mb: 5 }}>
        {content?.fields?.description}
        <br />
        {content?.fields?.descriptionTwo}
      </Typography>
      <AuthNewPasswordForm labels={content} />
      <Stack spacing={1}>
        {/* <Item>

          Don’t have a code? Resend code
        </Item> */}
        <Item>
          <Link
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
            {content?.fields?.backToSignIn}
          </Link>
        </Item>
      </Stack>
    </>
  );
}
