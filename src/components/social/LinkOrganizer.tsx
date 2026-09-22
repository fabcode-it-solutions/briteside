'use client';

import React, { useState, useEffect } from 'react';
import { Building2, Link } from 'lucide-react';
import { useSocial } from '@/hooks/useSocial';
import { useToast } from '@/contexts/ToastContext';

interface Organizer {
  id: string;
  businessName: string;
  businessDescription?: string;
  logoUrl?: string;
}

const LinkOrganizer = React.memo(() => {
  const { getUserOrganizers, linkOrganizer, loading } = useSocial();
  const { success, error } = useToast();
  const [organizers, setOrganizers] = useState<Organizer[]>([]);
  const [selectedOrganizer, setSelectedOrganizer] = useState<string>('');

  useEffect(() => {
    const loadOrganizers = async () => {
      try {
        const userOrganizers = await getUserOrganizers();
        setOrganizers(userOrganizers);
      } catch (err) {
        console.error('Failed to load organizers:', err);
      }
    };

    loadOrganizers();
  }, [getUserOrganizers]);

  const handleLinkOrganizer = async () => {
    if (!selectedOrganizer) return;

    try {
      await linkOrganizer(selectedOrganizer);
      success('Organizer Linked', 'Your organizer profile has been linked successfully');
    } catch (err) {
      error('Link Failed', 'Failed to link organizer profile');
    }
  };

  if (organizers.length === 0) {
    return null;
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-input p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        <Building2 className="w-5 h-5 inline mr-2" />
        Link Your Organization
      </h3>

      <p className="text-gray-600 text-sm mb-4">
        Link your organizer profile to showcase your events in the social feed
      </p>

      <div className="space-y-4">
        <select
          value={selectedOrganizer}
          onChange={e => setSelectedOrganizer(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">Select an organization</option>
          {organizers.map(org => (
            <option key={org.id} value={org.id}>
              {org.businessName}
            </option>
          ))}
        </select>

        <button
          onClick={handleLinkOrganizer}
          disabled={!selectedOrganizer || loading}
          className="w-full inline-flex items-center justify-center px-4 py-2 bg-blue-600  text-primary dark:text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Link className="w-4 h-4 mr-2" />
          {loading ? 'Linking...' : 'Link Organization'}
        </button>
      </div>
    </div>
  );
});

LinkOrganizer.displayName = 'LinkOrganizer';

export default LinkOrganizer;
