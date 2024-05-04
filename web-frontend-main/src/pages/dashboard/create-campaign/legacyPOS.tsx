import { ReactElement } from 'react';
import Head from 'next/head';
import { StepperLayout } from '@/src/sections/@dashboard/createCampaign/Stepper';
import LegacyPOSPage from '@/src/sections/@dashboard/createCampaign/LegacyPOS';
import { contentfulClient, EntryResponse } from '@/src/contentful';
import DashboardLayout from '../../../layouts/dashboard';

LegacyPOS.getLayout = (page: ReactElement) => {
  return (
    <DashboardLayout>
      <StepperLayout startPoint={1}>{page}</StepperLayout>
    </DashboardLayout>
  );
};

type LegacyPOSProps = {
  content: EntryResponse;
};

export const getStaticProps: () => Promise<{
  props: { content: EntryResponse | null };
}> = async () => {
  const content = await contentfulClient.getEntry('PHx9JzDoyTxpqgjM7MccX');
  return { props: { content } };
};

export default function LegacyPOS({ content }: LegacyPOSProps) {
  return (
    <>
      <Head>
        <title>{content?.fields?.pageTitle}</title>
      </Head>
      <LegacyPOSPage legacyPos={content?.fields} />
    </>
  );
}
