import { Users, MessageCircle, Calendar, Video, Globe, Shield } from 'lucide-react';
import FeatureGridSection from '../eventOrganizer/FeatureSection';

const CommunityFeatures = () => {
  return (
    <FeatureGridSection
      title="Tools to grow and engage your community"
      description="Everything you need to build, manage, and monetize thriving communities."
      backgroundClass="bg-muted/30"
      features={[
        {
          icon: <Users className="h-6 w-6 text-primary" />,
          title: 'Member Management',
          description:
            'Easily manage members, approve requests, and assign roles like moderators and admins.',
        },
        {
          icon: <MessageCircle className="h-6 w-6 text-primary" />,
          title: 'Group Discussions',
          description:
            'Built-in discussion boards and chat. Keep conversations organized with topics and threads.',
        },
        {
          icon: <Calendar className="h-6 w-6 text-primary" />,
          title: 'Group Events',
          description:
            'Schedule meetups, workshops, and events exclusively for your group members.',
        },
        {
          icon: <Video className="h-6 w-6 text-primary" />,
          title: '1:1 Video Chat (Paid)',
          description:
            'Enable paid 1:1 video sessions for your group. A powerful monetization tool for organizers.',
        },
        {
          icon: <Globe className="h-6 w-6 text-primary" />,
          title: 'Social Discovery',
          description:
            'Your group appears in searches and recommendations. Grow organically through our social feed.',
        },
        {
          icon: <Shield className="h-6 w-6 text-primary" />,
          title: 'Privacy Controls',
          description:
            'Public, private, or invite-only. Full control over who can see and join your group.',
        },
      ]}
    />
  );
};

export default CommunityFeatures;
