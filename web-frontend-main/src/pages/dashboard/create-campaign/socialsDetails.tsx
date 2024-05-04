import { useEffect, ReactElement } from 'react';
import Head from 'next/head';
import { StepperLayout } from '@/src/sections/@dashboard/createCampaign/Stepper';
import SocialsDetails from '@/src/sections/@dashboard/createCampaign/SocialsDetails';
import { contentfulClient, EntryResponse } from '@/src/contentful';
import { useRouter } from 'next/router';
import { useTheme } from '@mui/material/styles';
import { Button } from '@mui/material';
import DashboardLayout from '../../../layouts/dashboard';

SocialsDetail.getLayout = (page: ReactElement) => {
  return (
    <DashboardLayout>
      <StepperLayout startPoint={0}>{page}</StepperLayout>
    </DashboardLayout>
  );
};

type SocialsDetailProps = {
  content?: EntryResponse;
};

export const getStaticProps: () => Promise<{
  props: { content: EntryResponse | null };
}> = async () => {
  const content = await contentfulClient.getEntry('66p66mCc6R5OHKNL1oa4h0');
  return { props: { content } };
};

function SocialsDetail({ content }: SocialsDetailProps) {
  const router = useRouter();
  const theme = useTheme();
  const handleBack = () => router.back();
  return (
    <>
      <Button
        onClick={handleBack}
        sx={{
          mr: 1,
          bgcolor: theme.palette.primary.main,
          '&:hover': { bgcolor: theme.palette.grey[500] },
        }}
        variant="contained"
      >
        Back
      </Button>
      <Head>
        <title>{content?.fields?.socialsDetailsPageTitle}</title>
      </Head>
      <SocialsDetails createCampaign={content?.fields} />
    </>
  );
}

export default SocialsDetail;
