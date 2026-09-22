// import GroupDetails from '@/components/groups/groupDetailsComponents/GroupDetails';
// import { Metadata } from 'next';

interface GroupPageProps {
  params: { groupId: string };
}

// export async function generateMetadata({
//   params,
// }: GroupPageProps): Promise<Metadata> {
//   const { groupId } = await params;
//   return {
//     title: `Group Details - Gokiro`,
//     description: `View group details and information`,
//   };
// }

// export default async function GroupPage({ params }: GroupPageProps) {
//   const { groupId } = await params;

//   return <GroupDetails groupId={groupId} />;
// }
import GroupDetails from '@/components/groups/components/GroupDetailTabs';
import React from 'react';

const page = async ({ params }: GroupPageProps) => {
  const { groupId } = await params;
  return (
    <div className="mb-14 sm:mb-0">
      <GroupDetails groupId={groupId} />
    </div>
  );
};

export default page;
