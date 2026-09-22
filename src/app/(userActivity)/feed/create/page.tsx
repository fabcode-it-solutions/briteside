import React, { Suspense } from 'react';
import CreatePostPage from './wrapper';

const page = () => {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CreatePostPage />
    </Suspense>
  );
};

export default page;
