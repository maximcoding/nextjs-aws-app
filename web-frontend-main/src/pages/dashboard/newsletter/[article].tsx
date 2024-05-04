import { ReactElement, ReactNode, useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { AssetResponse, contentfulClient, EntryResponse } from 'src/contentful';
import { documentToReactComponents } from '@contentful/rich-text-react-renderer';
import { BLOCKS, INLINES, MARKS } from '@contentful/rich-text-types';
import { Container, Stack, Box, Button } from '@mui/material';
import { useSettingsContext } from 'src/components/settings';
import NewsLetterHero from 'src/sections/@dashboard/newletters/NewsLetterHero';
import DashboardLayout from '../../../layouts/dashboard';

Article.getLayout = (page: ReactElement) => {
  return <DashboardLayout pageName="News Letter">{page}</DashboardLayout>;
};

type ArticleProps = {
  content?: EntryResponse;
};

export const getStaticProps = async (ctx: any) => {
  const content = await contentfulClient.getEntriesByContentType('newsletter', {
    field: 'slug',
    value: ctx?.params?.article,
  });
  return { props: { content: content[0] } };
};

export const getStaticPaths = async () => {
  const articles = await contentfulClient.getEntriesByContentType('newsletter');

  const paths = articles.map((article: any) => ({
    params: { article: article.fields.slug },
  }));

  return { paths, fallback: false };
};

export default function Article({ content }: ArticleProps) {
  const { themeStretch } = useSettingsContext();

  const options = {
    renderMark: {
      [MARKS.CODE]: (text: ReactNode): JSX.Element => {
        return (
          <pre>
            <code>{text}</code>
          </pre>
        );
      },
    },
    renderNode: {
      [BLOCKS.PARAGRAPH]: (node: any, children: ReactNode): JSX.Element => {
        if (
          node.content.find((item: any) => item.marks?.find((mark: any) => mark.type === 'code'))
        ) {
          return (
            <div>
              <pre>
                <code>{children}</code>
              </pre>
            </div>
          );
        }

        return <p>{children}</p>;
      },

      [INLINES.ENTRY_HYPERLINK]: (node: any): JSX.Element | undefined => {
        if (node.data.target.sys.contentType.sys.id === 'post') {
          return (
            <Link href={`/posts/${node.data.target.fields.slug}`}>
              {node.data.target.fields.title}
            </Link>
          );
        }
        return undefined;
      },

      [INLINES.HYPERLINK]: (node: any): JSX.Element => {
        const text = node.content.find((item: any) => item.nodeType === 'text')?.value;
        return (
          <a href={node.data.uri} target="_blank" rel="noopener noreferrer">
            {text}
          </a>
        );
      },

      [BLOCKS.EMBEDDED_ENTRY]: (node: any): JSX.Element | undefined => {
        if (node.data.target.sys.contentType.sys.id === 'videoEmbed') {
          return (
            <iframe
              height="400"
              width="100%"
              src={node.data.target.fields.embedUrl}
              title={node.data.target.fields.title}
              allowFullScreen
            />
          );
        }
        return undefined;
      },

      [BLOCKS.EMBEDDED_ASSET]: (node: any): JSX.Element => {
        const [asset, setAsset] = useState<AssetResponse | undefined>();
        const assetId = node?.data?.target?.sys?.id;

        useEffect(() => {
          const fetchAsset = async () => {
            const assetResponse = await contentfulClient.getAsset(assetId);
            if (assetResponse) {
              setAsset(assetResponse);
            }
          };
          fetchAsset();
        }, [assetId]);

        return <img src={asset?.fields.file?.url} alt="" />;
      },
    },
  };
  const router = useRouter();

  return (
    <>
      <Head>
        <title> {content?.fields?.title} </title>
      </Head>
      <Container maxWidth={themeStretch ? false : 'lg'}>
        <Box my="30px">
          <Button
            variant="contained"
            color="inherit"
            onClick={() => {
              router.back();
            }}
          >
            Back
          </Button>
        </Box>
        <Stack
          sx={{
            borderRadius: 2,
            boxShadow: (theme) => ({
              md: theme.customShadows.card,
            }),
          }}
        >
          <NewsLetterHero post={content?.fields} />

          <Box
            sx={{
              py: 5,
              px: { md: 5 },
            }}
          >
            {documentToReactComponents(content?.fields?.content, options)}
          </Box>
        </Stack>
      </Container>
    </>
  );
}
