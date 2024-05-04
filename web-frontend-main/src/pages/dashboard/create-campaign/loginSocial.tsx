import { ReactElement } from 'react';
import Head from 'next/head';
import { StepperLayout } from '@/src/sections/@dashboard/createCampaign/Stepper';
import { contentfulClient, EntryResponse } from '@/src/contentful';
import LoginSocials from '@/src/sections/@dashboard/createCampaign/ConnectSocials/LoginSocials';
import { GetServerSidePropsContext } from 'next';
import DashboardLayout from '../../../layouts/dashboard';

CreateCampaigns.getLayout = (page: ReactElement) => {
  return (
    <DashboardLayout pageName="Create Campaign">
      <StepperLayout startPoint={0}>{page}</StepperLayout>
    </DashboardLayout>
  );
};

type CreateCampaignsProps = {
  content: EntryResponse;
  providers: any;
};
export default function CreateCampaigns({ content, providers }: CreateCampaignsProps) {
  return (
    <>
      <Head>
        <title>{content?.fields?.connectSocialsPageTitle}</title>
      </Head>
      <LoginSocials providers={providers} content={content} />
    </>
  );
}

export async function getStaticProps(context: GetServerSidePropsContext) {
  const content = await contentfulClient.getEntry('66p66mCc6R5OHKNL1oa4h0');
  return {
    props: { content },
  };
}
