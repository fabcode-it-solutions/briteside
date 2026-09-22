import { GroupAnalyticsPage } from '@/components/groups/analytics';

interface AnalyticsPageProps {
  params: Promise<{ groupId: string }>;
}

export default async function AnalyticsPage({ params }: AnalyticsPageProps) {
  const { groupId } = await params;

  return <GroupAnalyticsPage groupId={groupId} />;
}
