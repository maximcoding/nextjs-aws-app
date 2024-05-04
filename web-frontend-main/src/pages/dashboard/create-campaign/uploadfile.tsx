import { ReactElement } from 'react';
import Head from 'next/head';
import UploadFile from '@/src/sections/@dashboard/createCampaign/UploadFile';
import { StepperLayout } from '@/src/sections/@dashboard/createCampaign/Stepper';
import { contentfulClient, EntryResponse } from '@/src/contentful';
import DashboardLayout from '../../../layouts/dashboard';

Uploadfile.getLayout = (page: ReactElement) => {
  return (
    <DashboardLayout>
      <StepperLayout startPoint={1}>{page}</StepperLayout>
    </DashboardLayout>
  );
};

type UploadFileProps = {
  content: EntryResponse;
};

export const getStaticProps: () => Promise<{
  props: { content: EntryResponse | null };
}> = async () => {
  const content = await contentfulClient.getEntry('6Z1kuFVcOdXt5EfPDvcurL');
  return { props: { content } };
};

export default function Uploadfile({ content }: UploadFileProps) {
  return (
    <>
      <Head>
        <title>{content?.fields?.uploadFilePageTitle}</title>
      </Head>

      <UploadFile fileUpload={content?.fields} />
    </>
  );
}
