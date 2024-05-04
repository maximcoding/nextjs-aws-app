import Head from 'next/head';
import { contentfulClient } from 'src/contentful';
import { VerifyPageContent } from '@/src/types/content/verify-page.content';
import Verify from '@/src/sections/auth/Verify';
import { PATH_DASHBOARD } from '@/src/routes/paths';
import { NextPageContext } from 'next';
import { withSSRContext } from 'aws-amplify';
import useHasMounted from '@/src/hooks/useHasMounted';
import LoadingScreen from '@/src/components/loading-screen';
import CompactLayout from '../../layouts/compact';

VerifyCodePage.getLayout = (page: React.ReactElement) => <CompactLayout>{page}</CompactLayout>;

export type VerifyStaticProps = {
  content?: VerifyPageContent;
};

export async function getServerSideProps(context: NextPageContext) {
  const notVerifiedFlow = async () => {
    const content = await contentfulClient.getEntry('6ixC8BNcToLHf6UpA98rIC');
    return {
      props: { content },
    };
  };

  try {
    const { Auth } = withSSRContext(context);
    const cognitoUser = await Auth.currentAuthenticatedUser();
    const isEmailVerified = cognitoUser?.attributes?.email_verified;
    if (isEmailVerified) {
      return {
        redirect: {
          permanent: false,
          destination: PATH_DASHBOARD.root,
        },
        props: {},
      };
    }
  } catch (err) {
    return notVerifiedFlow();
  }
  return notVerifiedFlow();
}

export default function VerifyCodePage({ content }: VerifyStaticProps) {
  const mounted = useHasMounted();
  if (!mounted) {
    return <LoadingScreen />;
  }
  return (
    <>
      <Head>
        <title>{content?.fields?.pageTitle}</title>
      </Head>
      <Verify content={content} />
    </>
  );
}
