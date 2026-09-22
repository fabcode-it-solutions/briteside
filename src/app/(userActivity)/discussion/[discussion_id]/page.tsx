import DiscussionClient from './DiscussionClient';
import type { Metadata } from 'next';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: 'Discussion',
  };
}

export default function Page() {
  return <DiscussionClient />;
}
