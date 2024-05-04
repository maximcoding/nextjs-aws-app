import { documentToReactComponents } from '@contentful/rich-text-react-renderer';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { contentfulClient } from 'src/contentful';
import { Container, Typography, Box } from '@mui/material';
import { LoadingButton } from '@mui/lab';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import useApi from 'src/hooks/useApi';
import { TermsPageContent } from '@/src/types/content/terms-page.content';
import { NextPageContext } from 'next';
import useHasMounted from '@/src/hooks/useHasMounted';
import { withSSRContext } from 'aws-amplify';
import { appLocalStorage } from '@/src/utils/localStorage';
import { useEffect } from 'react';
import SimpleLayout from '../../layouts/simple';
import { EmailInboxIcon } from '../../assets/icons';
import { PATH_AUTH, PATH_DASHBOARD } from '../../routes/paths';

TermsPage.getLayout = (page: React.ReactElement) => <SimpleLayout>{page}</SimpleLayout>;

export type TermsStaticProps = {
  content?: TermsPageContent;
};

export async function getServerSideProps(context: NextPageContext) {
  try {
    const { Auth } = withSSRContext(context);
    const cognitoUser = await Auth.currentAuthenticatedUser();
  } catch (err) {
    return {
      redirect: {
        permanent: false,
        destination: PATH_AUTH.login,
      },
      props: {},
    };
  }
  const content = await contentfulClient.getEntry('7HsGlFaeYpqPJly8ord4Fr');
  return { props: { content } };
}

export default function TermsPage({ content }: TermsStaticProps) {
  const hasMounted = useHasMounted();
  const router = useRouter();

  const onTermsAcceptedSuccess = () => {
    router.push(PATH_DASHBOARD.root);
  };

  const { updateUser, isLoading, termsAccepted } = useApi({ onTermsAcceptedSuccess });

  const handleOnClickVerify = () => {
    if (termsAccepted) {
      router.push(PATH_DASHBOARD.root);
    } else {
      updateUser({ termsAccepted: true });
    }
  };

  return (
    <>
      <Head>
        <title>{content?.fields?.pageTitle}</title>
      </Head>
      {hasMounted && (
        <Container maxWidth="lg" sx={{ textAlign: 'center', pt: 10 }}>
          {!termsAccepted && (
            <Box
              onClick={() => router.back()}
              sx={{
                cursor: 'pointer',
                textAlign: 'left',
                my: 3,
                fontWeight: 'bold',
                display: 'flex',
                alignItems: 'center',
                fontSize: '15px',
              }}
            >
              <ArrowBackIosIcon />
              {content?.fields?.back}
            </Box>
          )}
          <EmailInboxIcon sx={{ mb: 5, height: 96 }} />

          <Typography variant="h3">{content?.fields?.title}</Typography>
          <Box sx={{ height: '40vh', overflowY: 'scroll', mb: 5 }}>
            {documentToReactComponents(content?.fields?.description)}
          </Box>

          <LoadingButton
            color="inherit"
            size="large"
            type="submit"
            variant="contained"
            onClick={handleOnClickVerify}
            loading={isLoading.updateUser || isLoading.getUser}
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
            {termsAccepted ? content?.fields?.goToDashboard : content?.fields?.buttonText}
          </LoadingButton>
        </Container>
      )}
    </>
  );
}
