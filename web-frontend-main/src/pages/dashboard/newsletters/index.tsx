import { Grid, Container, Box } from '@mui/material';
import Head from 'next/head';
import { useSettingsContext } from 'src/components/settings';
import { AppWelcome } from 'src/sections/@dashboard/general/app';

import NewsLettersCard from 'src/sections/@dashboard/newletters/NewsLettersCards';
import { SkeletonPostItem } from 'src/components/skeleton';
import { contentfulClient, EntryResponse } from 'src/contentful';
import { BlogPostsSearch } from 'src/sections/@dashboard/blog';
import DashboardLayout from '../../../layouts/dashboard';

NewsLetters.getLayout = (page: React.ReactElement) => {
  return <DashboardLayout pageName="Newsletter">{page}</DashboardLayout>;
};

type NewsLettersProps = {
  newsLetters: EntryResponse[];
  content: EntryResponse;
  asset: EntryResponse;
};

export const getStaticProps = async () => {
  const newsLetters = await contentfulClient.getEntriesByContentType('newsletter');
  const content = await contentfulClient.getEntry('7t1xa2Ugv5DD7J4onIDDAY');
  const asset = await contentfulClient.getAsset(content?.fields?.welcomeMedia?.sys?.id);
  return {
    props: {
      newsLetters,
      content,
      asset,
    },
  };
};

export default function NewsLetters({ newsLetters, content, asset }: NewsLettersProps) {
  const { themeStretch } = useSettingsContext();

  return (
    <>
      <Head>
        <title>{content?.fields?.pageTitle}</title>
      </Head>

      <Container maxWidth={themeStretch ? false : 'xl'}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={12}>
            <AppWelcome
              title={content?.fields?.welcomeHeading}
              description={content?.fields?.welcomeDescription}
              img={<Box component="img" sx={{ height: '360px' }} src={asset?.fields?.file?.url} />}
            />
          </Grid>
          <Grid
            item
            xs={12}
            sm={12}
            md={12}
            display={{ md: 'flex', xs: 'unset' }}
            justifyContent={{ md: 'center', xs: 'unset' }}
            my="20px"
            width="100%"
          >
            <BlogPostsSearch />
          </Grid>

          {newsLetters
            ?.sort((a: any, b: any) => a?.fields?.rank - b.fields?.rank)
            ?.map((post: any, index: number) =>
              post ? (
                <Grid
                  mt="20px"
                  key={index}
                  item
                  xs={12}
                  sm={6}
                  md={(post?.fields?.rank === 0 && 6) || 3}
                >
                  <NewsLettersCard
                    post={post.fields}
                    index={post?.fields?.rank}
                    createdAt={post.sys.createdAt}
                  />
                </Grid>
              ) : (
                <SkeletonPostItem key={index} />
              )
            )}
        </Grid>
      </Container>
    </>
  );
}
