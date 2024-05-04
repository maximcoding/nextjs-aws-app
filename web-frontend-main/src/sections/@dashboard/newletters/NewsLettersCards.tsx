// next
import { useEffect, useState } from 'react';
import NextLink from 'next/link';
// @mui
import { alpha, styled } from '@mui/material/styles';
import { Box, Card, Typography, CardContent, Link } from '@mui/material';
// routes
import { AssetResponse, contentfulClient } from 'src/contentful';
import { fDate } from 'src/utils/formatTime';

// hooks
import useResponsive from '../../../hooks/useResponsive';

// components
import Image from '../../../components/image';
import TextMaxLine from '../../../components/text-max-line';

// ----------------------------------------------------------------------

const StyledOverlay = styled('div')(({ theme }) => ({
  top: 0,
  zIndex: 1,
  width: '100%',
  height: '100%',
  position: 'absolute',
  backgroundColor: alpha(theme.palette.grey[900], 0.64),
}));

// ----------------------------------------------------------------------

type Props = {
  post?: any;
  createdAt?: any;
  index?: number;
};

export default function NewsLettersCard({ post, index, createdAt }: Props) {
  const { title, rank, thumbnail, slug } = post;

  const isDesktop = useResponsive('up', 'md');
  const latestPost = rank === 0 || rank === 1 || rank === 2;

  const [asset, setAsset] = useState<AssetResponse | undefined>();
  const assetId = thumbnail?.sys?.id;

  useEffect(() => {
    const fetchAsset = async () => {
      const assetResponse = await contentfulClient.getAsset(assetId);
      if (assetResponse) {
        setAsset(assetResponse);
      }
    };
    fetchAsset();
  }, [assetId]);

  if (isDesktop && latestPost) {
    return (
      <Card>
        <PostContent title={title} index={rank} createdAt={createdAt} slug={slug} />
        <Box
          sx={{
            transition: '1s',
            '&:hover': {
              transform: ' scale(1.1)',
            },
          }}
        >
          <StyledOverlay />
          <Link component={NextLink} prefetch={false} href={`newsletter/${slug} `} color="inherit">
            <Image
              alt="cover"
              src={asset?.fields.file?.url}
              sx={{
                height: 360,
              }}
            />
          </Link>
        </Box>
      </Card>
    );
  }

  return (
    <Card>
      <Box
        sx={{
          position: 'relative',
          transition: '1s',
          '&:hover': {
            transform: ' scale(1.1)',
          },
        }}
      >
        <Link component={NextLink} prefetch={false} href={`newsletter/${slug} `} color="inherit">
          <Image alt="cover" src={asset?.fields.file?.url} ratio="4/3" />
        </Link>
      </Box>
      <PostContent title={title} createdAt={createdAt} slug={slug} />
    </Card>
  );
}

// ----------------------------------------------------------------------

type PostContentProps = {
  title?: string;
  createdAt?: any;
  index?: number;
  slug: string;
};

export function PostContent({ title, index, createdAt, slug }: PostContentProps) {
  // const isDesktop = useResponsive('up', 'md');

  //   const linkTo = PATH_DASHBOARD.blog.view(paramCase(title));

  const latestPostLarge = index === 0;

  const latestPostSmall = index === 1 || index === 2;

  //   const POST_INFO = [
  //     { id: 'comment', value: comment, icon: 'eva:message-circle-fill' },
  //     { id: 'view', value: view, icon: 'eva:eye-fill' },
  //     { id: 'share', value: share, icon: 'eva:share-fill' },
  //   ];

  return (
    <CardContent
      sx={{
        pt: 4.5,
        width: 1,
        ...((latestPostLarge || latestPostSmall) && {
          pt: 0,
          zIndex: 9,
          bottom: 0,
          position: 'absolute',
          color: 'common.white',
        }),
      }}
    >
      <Typography
        gutterBottom
        variant="caption"
        component="div"
        sx={{
          color: 'text.disabled',
          ...((latestPostLarge || latestPostSmall) && {
            opacity: 0.64,
            color: 'common.white',
          }),
        }}
      >
        {fDate(createdAt)}
      </Typography>

      <Link component={NextLink} prefetch={false} href={`newsletter/${slug} `} color="inherit">
        <TextMaxLine variant={latestPostLarge ? 'h5' : 'subtitle2'} line={2} persistent>
          {title}
        </TextMaxLine>
      </Link>
    </CardContent>
  );
}
