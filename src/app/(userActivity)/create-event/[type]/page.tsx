import StepEventFormNew from '@/components/events/forms/StepEventForm';

export default function CreateEventTypePage() {
  return <StepEventFormNew />;
}

export function generateStaticParams() {
  return [{ type: 'free' }, { type: 'paid' }];
}
