interface GroupPageProps {
  params: { groupId: string };
}

import GroupInfoCard from '@/components/groups/groupDetailsComponents/GroupInfoCard';
import EditGroupForm from '@/components/groups/settings/GroupInfoForm';
import React from 'react';

const page = async ({ params }: GroupPageProps) => {
  const { groupId } = await params;
  return (
    <div className="mb-14 sm:mb-0">
      <EditGroupForm groupId={groupId} />
    </div>
  );
};

export default page;
