import { ReactElement } from 'react';
import Head from 'next/head';
import { contentfulClient, EntryResponse } from '@/src/contentful';
import { StepperLayout } from '@/src/sections/@dashboard/createCampaign/Stepper';
import FieldsMapping from '@/src/sections/@dashboard/createCampaign/FieldsMapping';

import DashboardLayout from '../../../layouts/dashboard';

FiledMapping.getLayout = (page: ReactElement) => {
  return (
    <DashboardLayout>
      <StepperLayout startPoint={1}>{page}</StepperLayout>
    </DashboardLayout>
  );
};

type FiledMappingProps = {
  content: EntryResponse;
};

export const getStaticProps: () => Promise<{
  props: { content: EntryResponse | null };
}> = async () => {
  const content = await contentfulClient.getEntry('6Z1kuFVcOdXt5EfPDvcurL');
  return { props: { content } };
};

export default function FiledMapping({ content }: FiledMappingProps) {
  return (
    <>
      <Head>
        <title>{content?.fields?.fieldMappingPageTitle}</title>
      </Head>
      <FieldsMapping fieldsMapping={content?.fields} />
    </>
  );
}
