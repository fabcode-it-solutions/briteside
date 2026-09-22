import React from 'react';
import Link from 'next/link';
import { User, ExternalLink } from 'lucide-react';
import { EventWithDetails } from '@/types/event';

interface EventOrganizerInfoProps {
  organizer: EventWithDetails['organizer'];
}

const EventOrganizerInfo: React.FC<EventOrganizerInfoProps> = ({ organizer }) => {
  if (!organizer) return null;
  return (
    <div className="bg-white rounded-xl shadow-sm border border-input p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">Organized by</h2>
      <div className="flex items-start justify-between">
        <div className="flex items-start">
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mr-4">
            <User className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h3 className="font-medium text-gray-900">{organizer.businessName || ''}</h3>
            {organizer.businessDescription && (
              <p className="text-sm text-gray-600 mt-1">{organizer.businessDescription}</p>
            )}
            {organizer.websiteUrl && (
              <a
                href={organizer.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-blue-600 hover:text-blue-700 mt-1 inline-block"
              >
                Visit website
              </a>
            )}
          </div>
        </div>
        {organizer.id && (
          <Link
            href={`/organizer-profile/${organizer.id}`}
            className="flex items-center space-x-1 text-sm text-blue-600 hover:text-blue-700 transition-colors"
          >
            <span>View Profile</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        )}
      </div>
    </div>
  );
};

export default React.memo(EventOrganizerInfo);
