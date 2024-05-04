import Head from 'next/head';
import { StepperLayout } from '@/src/sections/@dashboard/createCampaign/Stepper';
import ManualConnectSections from '@/src/sections/@dashboard/createCampaign/ManualConnect';
import { contentfulClient, EntryResponse } from '@/src/contentful';
import DashboardLayout from '../../../layouts/dashboard';

ManualConnect.getLayout = (page: React.ReactElement) => {
  return (
    <DashboardLayout>
      <StepperLayout startPoint={1}>{page}</StepperLayout>
    </DashboardLayout>
  );
};

type ManualConnectProps = {
  content: EntryResponse;
};

export const getStaticProps: () => Promise<{
  props: { content: EntryResponse | null };
}> = async () => {
  const content = await contentfulClient.getEntry('6Z1kuFVcOdXt5EfPDvcurL');
  return { props: { content } };
};

export default function ManualConnect({ content }: ManualConnectProps) {
  return (
    <>
      <Head>
        <title>{content?.fields?.manualConnectPageTilte}</title>
      </Head>
      <ManualConnectSections manualConnect={content?.fields} />
    </>
  );
}
