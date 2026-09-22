'use client';

import ProfileEditPage from '@/components/social/ProfileEditPage';
import React, { useEffect, useState } from 'react';
import { useSocialApi } from '@/hooks/useSocialApi';

const Bone = ({ className = '' }: { className?: string }) => (
  <div className={`rounded-xl bg-white/[0.06] animate-pulse ${className}`} />
);

const ProfileEditSkeleton = () => (
  <div className="min-h-screen bg-[#0a0a0a]">
    <div className="sticky top-0 z-40 bg-[#0a0a0a]/90 backdrop-blur-md border-b border-white/[0.06]">
      <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
        <Bone className="w-16 h-5" />
        <Bone className="w-24 h-5" />
        <Bone className="w-16 h-8 rounded-full" />
      </div>
    </div>

    <div className="max-w-2xl mx-auto px-4 py-6 flex flex-col gap-4">
      <div className="rounded-2xl border border-white/[0.07] bg-[#111] p-5 flex flex-col gap-4">
        <Bone className="w-28 h-4" />
        <Bone className="w-48 h-3" />
        <div className="grid grid-cols-3 gap-3">
          <Bone className="w-full aspect-[4/3]" />
          <Bone className="w-full aspect-[4/3]" />
          <Bone className="w-full aspect-[4/3]" />
        </div>
      </div>
      <div className="rounded-2xl border border-white/[0.07] bg-[#111] p-5 flex flex-col gap-4">
        <Bone className="w-16 h-4" />
        <Bone className="w-24 h-3" />
        <Bone className="w-full h-24" />
      </div>
      <div className="rounded-2xl border border-white/[0.07] bg-[#111] p-5 flex flex-col gap-4">
        <Bone className="w-16 h-4" />
        <Bone className="w-full h-11" />
        <Bone className="w-full h-11" />
      </div>
      <div className="rounded-2xl border border-white/[0.07] bg-[#111] p-5 flex flex-col gap-4">
        <Bone className="w-20 h-4" />
        <div className="grid grid-cols-2 gap-4">
          <Bone className="w-full h-11" />
          <Bone className="w-full h-11" />
        </div>
      </div>
      <Bone className="w-full h-14 rounded-2xl" />
    </div>
  </div>
);

type InitialProfile = Partial<{
  bio: string;
  website: string;
  location: string;
  status: string;
  gender: 'male' | 'female' | 'non_binary' | 'prefer_not_to_say' | 'other' | '';
  dob: string;
  coverImages: string[];
  isPublic: boolean;
  user?: { firstName?: string; lastName?: string; image?: string; dob?: string };
}>;

const EditWrapper = () => {
  const { getProfile } = useSocialApi();
  const [profile, setProfile] = useState<InitialProfile | undefined>(undefined);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const username = window.location.pathname.split('/')[2];
        const data = await getProfile(username);
        setProfile(data);
      } catch (err) {
        console.error('Failed to fetch profile:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [getProfile]);

  if (loading) return <ProfileEditSkeleton />;

  return <ProfileEditPage initialProfile={profile} />;
};

export default EditWrapper;
