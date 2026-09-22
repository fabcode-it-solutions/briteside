import type { Metadata } from 'next';
import GoLivePage from '@/components/live/GoLivePage';

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: 'Go Live | Gokiro',
    description: 'You are live on Gokiro. Your followers can watch your stream.',
    robots: { index: false, follow: false }, // never index the broadcaster page
  };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  return <GoLivePage livestreamId={id} />;
}
