'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, BarChart3, ChevronDown, Building2, UsersRound } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useUserStore } from '@/stores/userStore';
import OrganizerOnboardingModal from '@/components/events/OrganizerOnboardingModal';

const OrganizerDropdown: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { user } = useAuth();
  const { organizer, loading } = useUserStore();

  const isOrganizer = !!organizer;
  // const organizerId = organizer?.id;

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleCreateEvent = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      setIsOpen(false);

      if (!user) {
        router.push('/login?callbackUrl=/events/create');
        return;
      }

      router.push('/events/create');
    },
    [user, isOrganizer, router]
  );

  const handleOrganizerCreated = useCallback(() => {
    setShowOnboarding(false);
    router.push('/events/create');
  }, [router]);

  if (loading) {
    return (
      <div className="inline-flex items-center px-4 py-2 bg-gray-200 rounded-lg animate-pulse">
        <div className="w-4 h-4 bg-gray-300 rounded mr-2" />
        <div className="w-16 h-4 bg-gray-300 rounded" />
      </div>
    );
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex items-center px-4 py-2 bg-blue-600  text-primary dark:text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
      >
        <Plus className="h-4 w-4 mr-2" />
        Organizer
        <ChevronDown className="h-4 w-4 ml-2" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-input z-50">
          <div className="py-1">
            <button
              onClick={handleCreateEvent}
              className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 text-left"
            >
              <Plus className="h-4 w-4 mr-3" />
              Create Event
            </button>
            <Link
              href="/groups/create"
              className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
              onClick={() => setIsOpen(false)}
            >
              <UsersRound className="h-4 w-4 mr-3" />
              Create Group
            </Link>
            {isOrganizer && (
              <Link
                href="/organizer"
                className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                onClick={() => setIsOpen(false)}
              >
                <BarChart3 className="h-4 w-4 mr-3" />
                Analytics Portal
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default OrganizerDropdown;
