import { Calendar, Ticket, Globe, QrCode, BarChart3, Mail } from 'lucide-react';
import FeatureGridSection from './FeatureSection';

const EventFeatures = () => {
  return (
    <FeatureGridSection
      title="Everything you need to run successful in-person and virtual events"
      description="Powerful tools designed specifically for event organizers, with built-in social promotion."
      footerText="No third party services needed!"
      features={[
        {
          icon: <Calendar className="h-6 w-6 text-primary" />,
          title: 'Easy Event Creation',
          description:
            'Create beautiful event pages in minutes. Add images, descriptions, schedules, and more.',
        },
        {
          icon: <Ticket className="h-6 w-6 text-primary" />,
          title: 'Ticketing & Payments',
          description:
            'Sell tickets directly. Support multiple ticket types, early bird pricing, and group discounts.',
        },
        {
          icon: <Globe className="h-6 w-6 text-primary" />,
          title: 'Social Discovery',
          description:
            'Your events appear in our social feed. Users discover and share events organically.',
        },
        {
          icon: <QrCode className="h-6 w-6 text-primary" />,
          title: 'Check-in & QR Codes',
          description: 'Streamlined check-in with QR codes. Track attendance in real-time.',
        },
        {
          icon: <BarChart3 className="h-6 w-6 text-primary" />,
          title: 'Analytics Dashboard',
          description:
            'Track ticket sales, page views, and attendee demographics. Make data-driven decisions.',
        },
        {
          icon: <Mail className="h-6 w-6 text-primary" />,
          title: 'Attendee Communication',
          description:
            'Send updates, reminders, and announcements directly to attendees through the platform.',
        },
      ]}
    />
  );
};

export default EventFeatures;
