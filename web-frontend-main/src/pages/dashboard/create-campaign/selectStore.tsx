import Head from 'next/head';
import { ReactElement } from 'react';
import SelectStore from '@/src/sections/@dashboard/createCampaign/SelectStore';
import { StepperLayout } from '@/src/sections/@dashboard/createCampaign/Stepper';
import { contentfulClient, EntryResponse } from '@/src/contentful';
import DashboardLayout from '../../../layouts/dashboard';

selectStore.getLayout = (page: ReactElement) => {
  return (
    <DashboardLayout>
      <StepperLayout startPoint={1}>{page}</StepperLayout>
    </DashboardLayout>
  );
};

type SelectStoreProps = {
  content?: EntryResponse;
};

export const getStaticProps: () => Promise<{
  props: { content: EntryResponse | null };
}> = async () => {
  const content = await contentfulClient.getEntry('4zIDP4840RZjTYeV0xTIho');
  return { props: { content } };
};

export default function selectStore({ content }: SelectStoreProps) {
  return (
    <>
      <Head>
        <title>{content?.fields?.selectStorePageTitle}</title>
      </Head>
      <SelectStore selectStore={content?.fields} />
    </>
  );
}
