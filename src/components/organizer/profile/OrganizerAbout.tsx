'use client';

import React from 'react';
import { OrganizerProfile } from '@/types/organizerProfile';

interface OrganizerAboutProps {
  organizer: OrganizerProfile;
}

const OrganizerAbout: React.FC<OrganizerAboutProps> = ({ organizer }) => {
  const hasContent = organizer.description || organizer.about || organizer.specialities?.length;

  if (!hasContent) {
    return (
      <div className="rounded-lg shadow-sm border border-input p-6">
        <p className="text-muted-foreground text-sm">No about information available.</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg shadow-sm border border-input p-6 space-y-4">
      {(organizer.description || organizer.about) && (
        <div>
          <h3 className="text-lg font-semibold mb-2">About</h3>
          <p className="text-muted-foreground text-sm leading-relaxed">
            {organizer.about || organizer.description}
          </p>
        </div>
      )}

      {organizer.specialities && organizer.specialities.length > 0 && (
        <div>
          <h4 className="font-semibold mb-2">Specialties</h4>
          <div className="flex flex-wrap gap-2">
            {organizer.specialities.map(tag => (
              <span
                key={tag}
                className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default OrganizerAbout;
