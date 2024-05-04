import dynamic from 'next/dynamic';
import { contentfulClient, EntryResponse } from 'src/contentful';
import Head from 'next/head';

const Register = dynamic(() => import('../../sections/auth/Register'));

type RegisterPageProps = {
  content: EntryResponse;
};

export const getStaticProps: () => Promise<{
  props: { content: EntryResponse | null };
}> = async () => {
  const content = await contentfulClient.getEntry('6snErgaNsygFNVx1sEHs49');
  return { props: { content } };
};

export default function RegisterPage({ content }: RegisterPageProps) {
  return (
    <>
      <Head>
        <title>{content?.fields?.pageTitle}</title>
      </Head>
      <Register data={content} />
    </>
  );
}
