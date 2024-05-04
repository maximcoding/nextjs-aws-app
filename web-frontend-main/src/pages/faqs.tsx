import Head from 'next/head';
import { Box, Container, Typography } from '@mui/material';
import { contentfulClient, EntryResponse } from 'src/contentful';
import MainLayout from '../layouts/main';
import { FaqsHero, FaqsList, FaqsForm } from '../sections/faqs';

FaqsPage.getLayout = (page: React.ReactElement) => <MainLayout>{page}</MainLayout>;

type FagsPageProps = {
  content?: EntryResponse;
};

export const getStaticProps: () => Promise<{
  props: { content: EntryResponse | null };
}> = async () => {
  const content = await contentfulClient.getEntry('57526RWLJtmZ60eqQtkveg');
  return { props: { content } };
};

export default function FaqsPage({ content }: FagsPageProps) {
  return (
    <>
      <Head>
        <title>{content?.fields?.pageTitle}</title>
      </Head>

      <FaqsHero faq={content?.fields} />

      <Container sx={{ pt: 15, pb: 10, position: 'relative' }}>
        {/* <FaqsCategory /> */}

        <Typography variant="h3" sx={{ mb: 5 }}>
          {content?.fields?.frequentlyAskedQuestions}
        </Typography>

        <Box
          gap={10}
          display="grid"
          gridTemplateColumns={{
            xs: 'repeat(1, 1fr)',
            md: 'repeat(2, 1fr)',
          }}
        >
          <FaqsList faq={content?.fields} />

          <FaqsForm faq={content?.fields} />
        </Box>
      </Container>
    </>
  );
}
