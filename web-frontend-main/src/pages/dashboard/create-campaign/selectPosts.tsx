import Head from 'next/head';
import { ReactElement } from 'react';
import SelectPost from '@/src/sections/@dashboard/createCampaign/SelectPosts/SelectPost';
import { StepperLayout } from '@/src/sections/@dashboard/createCampaign/Stepper';
import { contentfulClient, EntryResponse } from '@/src/contentful';
import DashboardLayout from '../../../layouts/dashboard';

SelectPosts.getLayout = (page: ReactElement) => {
  return (
    <DashboardLayout>
      <StepperLayout startPoint={0}>{page}</StepperLayout>
    </DashboardLayout>
  );
};

type SelectPostsProps = {
  content: EntryResponse;
};

export const getStaticProps: () => Promise<{
  props: { content: EntryResponse | null };
}> = async () => {
  const content = await contentfulClient.getEntry('66p66mCc6R5OHKNL1oa4h0');
  return { props: { content } };
};

export default function SelectPosts({ content }: SelectPostsProps) {
  return (
    <>
      <Head>
        <title>{content?.fields?.selectPostPageTitle}</title>
      </Head>
      <SelectPost createCampaign={content?.fields} />
    </>
  );
}
