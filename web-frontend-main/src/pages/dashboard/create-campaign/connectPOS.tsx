import Head from 'next/head';
import ConnectPos from '@/src/sections/@dashboard/createCampaign/ConnectPOS';

import { contentfulClient, EntryResponse } from '@/src/contentful';
import { StepperLayout } from '@/src/sections/@dashboard/createCampaign/Stepper';
import { ReactElement } from 'react';
import DashboardLayout from '../../../layouts/dashboard';

ConnectPOS.getLayout = (page: ReactElement) => {
  return (
    <DashboardLayout>
      <StepperLayout startPoint={1}>{page}</StepperLayout>
    </DashboardLayout>
  );
};

type ConnectPOSProps = {
  content: EntryResponse;
};

export const getStaticProps: () => Promise<{
  props: { content: EntryResponse | null };
}> = async () => {
  const content = await contentfulClient.getEntry('4zIDP4840RZjTYeV0xTIho');
  return { props: { content } };
};

export default function ConnectPOS({ content }: ConnectPOSProps) {
  return (
    <>
      <Head>
        <title>{content?.fields?.connectPOSpageTitle}</title>
      </Head>
      <ConnectPos connectPOS={content?.fields} />
    </>
  );
}
