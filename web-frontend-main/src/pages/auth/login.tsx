import Head from 'next/head';
import dynamic from 'next/dynamic';
import { contentfulClient, EntryResponse } from 'src/contentful';
import { LoginPageContent } from '@/src/types/content/login-page.content';

const Login = dynamic(() => import('../../sections/auth/Login'));
type LoginStaticProps = {
  content?: LoginPageContent;
};

export const getStaticProps: () => Promise<{
  props: { content: EntryResponse | null };
}> = async () => {
  const content = await contentfulClient.getEntry('62qjdXIUE3UZTGT2DHdA0f');
  return { props: { content } };
};

export default function LoginPage({ content }: LoginStaticProps) {
  return (
    <>
      <Head>
        <title>{content?.fields?.pageTitle}</title>
      </Head>
      <Login content={content} />
    </>
  );
}
