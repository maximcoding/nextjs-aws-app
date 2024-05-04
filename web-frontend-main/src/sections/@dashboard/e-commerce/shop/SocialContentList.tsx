import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/router';
// @mui
import { Box, BoxProps, Grid, Button } from '@mui/material';
// @type
import { PATH_DASHBOARD } from '@/src/routes/paths';
import { SocialContent } from '@/src/types/api';
// components
import { useSocialContext } from '@/src/hooks/useSocialContext.hook';
import { SkeletonProductItem } from '../../../../components/skeleton';
//
import SocialContentCard from './SocialContentCard';
import { useUserProfileContext } from '@/src/hooks/useUserProfileContext.hook';
import { LoadingButton } from '@mui/lab';

// ----------------------------------------------------------------------

interface Props extends BoxProps {
  data: SocialContent[] | null;
  loading: boolean;
}

export default function SocialContentList({ data, loading, ...other }: Props) {
  const { push } = useRouter();

  const [selected, setSelected] = useState<string[]>([]);
  const { setSelectedSocialPosts, selectedSocialPosts } = useSocialContext();
  const { selectedStore } = useUserProfileContext();

  const navigateNextScreen = () => {
    const storeHasPosConfig = !!selectedStore?.type;
    const storeHasLocation = !!selectedStore?.address;
    const storeHasName = !!selectedStore?.name;
    const isCampaignReady = storeHasPosConfig && storeHasLocation && storeHasName;
    const isStoreDataMissing = !storeHasPosConfig || !storeHasLocation || !storeHasName;

    if (!storeHasPosConfig) {
      push(PATH_DASHBOARD.createCampaign.selectStorePOS);
    } else if (isStoreDataMissing) {
      push(PATH_DASHBOARD.createCampaign.connectStoreManually);
    } else if (isCampaignReady) {
      push(PATH_DASHBOARD.createCampaign.launchCampaign);
    }
  };

  const getIdFromObject = (object: SocialContent) => object?.id || object.remoteId;
  const isSelected = (obj: SocialContent) => selected?.includes(getIdFromObject(obj));
  const unSelect = (obj: SocialContent) => selected.filter((id) => id !== getIdFromObject(obj));

  const handleCardClick = (socialContent: SocialContent) => {
    const selectedId = getIdFromObject(socialContent);
    let currentSelected = selected;
    if (isSelected(socialContent)) {
      currentSelected = unSelect(socialContent);
    } else if (currentSelected.length < 10) {
      currentSelected = [...currentSelected, selectedId];
    }
    setSelected([...currentSelected]);
    const selectedContent: SocialContent[] =
      data?.filter((obj: SocialContent) => currentSelected?.includes(getIdFromObject(obj))) || [];
    setSelectedSocialPosts(selectedContent);
  };

  const setDefaultSelectedIds: Function = useCallback(() => {
    if (!selected.length && selectedSocialPosts?.length) {
      const ids = selectedSocialPosts.map((obj) => getIdFromObject(obj));
      setSelected(ids);
    }
  }, [selected, selectedSocialPosts]);

  useEffect(() => {
    setDefaultSelectedIds();
  }, [setDefaultSelectedIds]);

  return (
    <Box
      sx={{
        position: 'relative',
        '&:after': {
          content: '""',
          bottom: 0,
          left: 0,
          right: 0,
          height: '20px' /* Change this value to adjust the height of the blurred area */,
          background:
            'linear-gradient(to bottom, rgba(255,255,255,0) 0%, rgba(255,255,255,1) 100%)',
          // filter: 'blur(0px)' /* Change this value to adjust the amount of blur */,
        },
      }}
    >
      <Box
        maxWidth="xl"
        sx={{
          width: '100%',
        }}
      >
        <Box
          gap={4}
          display="grid"
          gridTemplateColumns={{
            xs: 'repeat(2, 1fr)',
            sm: 'repeat(3, 1fr)',
            md: 'repeat(3, 1fr)',
            lg: 'repeat(4, 1fr)',
          }}
          {...other}
        >
          {(loading ? [] : data)?.map((socialContent: SocialContent, index) => {
            return socialContent ? (
              <SocialContentCard
                key={index}
                socialContent={socialContent}
                clickCallback={() => handleCardClick(socialContent)}
                isSelected={isSelected(socialContent)}
              />
            ) : (
              <SkeletonProductItem key={index} />
            );
          })}
        </Box>
        <Grid display="flex" justifyContent="center">
          <Box
            sx={{
              position: 'fixed',
              bottom: 20,
              p: 2,
              width: { xs: '100%', sm: '80%', md: '27%' },
            }}
          >
            <LoadingButton
              variant="contained"
              sx={{
                fontSize: { xs: '12px', sm: '12px', md: '14px' },
                width: { xs: '100%', sm: '100%' },
                py: { xs: 1, sm: 1.5 },
                px: { xs: 7, sm: 9, md: 8 },
                '&.Mui-disabled': {
                  background: '#3FD3F129',
                  color: 'primary.dark',
                },
              }}
              disabled={!selected?.length}
              onClick={navigateNextScreen}
            >
              continue {`${selected?.length}/10`}
            </LoadingButton>
          </Box>
        </Grid>
      </Box>
    </Box>
  );
}
