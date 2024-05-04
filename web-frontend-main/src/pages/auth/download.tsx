import { useState, useEffect, ReactElement } from 'react';
import Head from 'next/head';
import { contentfulClient, EntryResponse } from 'src/contentful';
import { Typography, Button, Stack, Box } from '@mui/material';
import Confetti from 'react-confetti';
import CompactLayout from '../../layouts/compact';
import Iconify from '../../components/iconify';

DownloadPage.getLayout = (page: ReactElement) => <CompactLayout>{page}</CompactLayout>;

type DownloadPageProps = {
  content: EntryResponse;
};
export const getStaticProps: () => Promise<{
  props: { content: EntryResponse | null };
}> = async () => {
  const content = await contentfulClient.getEntry('1uDN6XDWJA4PDAZudvbvuk');
  return { props: { content } };
};

export default function DownloadPage({ content }: DownloadPageProps) {
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  useEffect(() => {
    function handleResize() {
      setDimensions({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    }

    handleResize();

    window.addEventListener('resize', handleResize);

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <>
      <Head>
        <title>{content?.fields?.pageTitle}</title>
      </Head>

      <div>
        <Confetti
          recycle={false}
          numberOfPieces={150}
          colors={['#50d2f0', '#f9a655 ', '#3fd3f1']}
          width={dimensions.width}
          height={dimensions.height}
        />
      </div>
      <Box sx={{ textAlign: 'center' }}>
        <Iconify icon="mdi:tick-circle" color="#3fd3f1" width="100px" />
      </Box>

      <Typography variant="h3" paragraph>
        {content?.fields?.pageHeading}
      </Typography>

      <Typography sx={{ color: 'text.secondary', mb: 5 }}>
        {content?.fields?.descriptionOne}
      </Typography>
      <Typography color="secondary.main">{content?.fields?.releaseDate}</Typography>
      <Stack spacing={3}>
        <Button fullWidth size="large" type="submit" variant="contained" sx={{ mt: 3 }}>
          <Box
            component="a"
            sx={{ textDecoration: 'inherit', color: 'inherit' }}
            href={content?.fields?.ctaButtonLink}
            target="_blank"
          >
            {content?.fields?.ctaButtonText}
          </Box>
        </Button>
      </Stack>
    </>
  );
}
