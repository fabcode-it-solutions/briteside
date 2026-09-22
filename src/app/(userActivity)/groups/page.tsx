// import EventsListSkeleton from '@/components/events/lists/EventsListSkeleton';
// import GroupsPageWrapper from '@/components/groups/GroupsPageWrapper';
// import { Suspense } from 'react';

// export default function EventsPage() {
//   return (
//     <Suspense fallback={<EventsListSkeleton />}>
//       <GroupsPageWrapper />
//     </Suspense>
//   );
// }

import Groups from '@/components/groups/components/Group';
import React, { Suspense } from 'react';

const page = () => {
  return (
    <div className="mb-14 sm:mb-0">
      <Suspense fallback={<div>Loading...</div>}>
        <Groups />
      </Suspense>
    </div>
  );
};

export default page;
