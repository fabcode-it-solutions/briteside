import GroupTypeSelection from '@/components/groups/forms/StepperForm';

export default function CreateEventTypePage() {
  return <GroupTypeSelection />;
}

export function generateStaticParams() {
  return [{ type: 'free' }, { type: 'paid' }];
}
