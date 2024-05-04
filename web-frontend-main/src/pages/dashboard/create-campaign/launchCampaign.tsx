import { ReactElement } from 'react';
import Head from 'next/head';
import { contentfulClient, EntryResponse } from '@/src/contentful';
import { StepperLayout } from '@/src/sections/@dashboard/createCampaign/Stepper';
import LaunchCampaignPage from '@/src/sections/@dashboard/createCampaign/LaunchCampaign';
import DashboardLayout from '../../../layouts/dashboard';

LaunchCampaign.getLayout = (page: ReactElement) => {
  return (
    <DashboardLayout>
      <StepperLayout startPoint={2}>{page}</StepperLayout>
    </DashboardLayout>
  );
};

type LaunchCampaignProps = {
  content: EntryResponse;
};

export const getStaticProps: () => Promise<{
  props: { content: EntryResponse | null };
}> = async () => {
  const content = await contentfulClient.getEntry('9AHDWJYINTloVBPjaAK0U');
  return { props: { content } };
};

export default function LaunchCampaign({ content }: LaunchCampaignProps) {
  return (
    <>
      <Head>
        <title>{content?.fields?.pageTitle}</title>
      </Head>
      <LaunchCampaignPage content={content?.fields} />
    </>
  );
}
