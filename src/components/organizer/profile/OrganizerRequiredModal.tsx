/* eslint-disable @typescript-eslint/no-unused-expressions */
'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { UserCheck, ArrowRight, CheckCircle2, Sparkles, ChevronRight, Users } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';

interface OrganizerRequiredModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onContinue?: () => void;
}

const STEPS = [
  {
    icon: UserCheck,
    title: 'Create your Organizer Profile',
    description: 'Set up a quick profile so members know who you are. It only takes a minute!',
    accent: '#22c55e',
    accentBg: 'rgba(34,197,94,0.1)',
    accentBorder: 'rgba(34,197,94,0.2)',
  },
  {
    icon: Users,
    title: 'Come back & Create your Group',
    description: 'Once your organizer profile is ready, fill in your group details and launch it.',
    accent: '#22c55e',
    accentBg: 'rgba(34,197,94,0.07)',
    accentBorder: 'rgba(34,197,94,0.15)',
  },
  {
    icon: Sparkles,
    title: 'Promote Events',
    description: 'Share your events in goups.',
    accent: '#22c55e',
    accentBg: 'rgba(34,197,94,0.07)',
    accentBorder: 'rgba(34,197,94,0.15)',
  },
];

const PERKS = [
  'Trusted identity for your members',
  'Unlock paid & private groups',
  'Create unlimited groups',
];

export function OrganizerRequiredModal({
  open,
  onOpenChange,
  onContinue,
}: OrganizerRequiredModalProps) {
  const router = useRouter();
  const [activeStep, setActiveStep] = useState(0);

  const handleContinue = () => {
    onContinue ? onContinue() : router.push('/create-organizer-profile');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* <DialogContent 
        className="p-0 gap-0 overflow-hidden max-w-md rounded-xl"
        style={{
          background: '#1a1a2e',
          border: '1px solid rgba(255,255,255,0.08)',
          boxShadow: '0 32px 64px rgba(0,0,0,0.6)',
        }}
      > */}
      <DialogContent
        className="p-0 gap-0 overflow-visible max-w-md bg-card
             max-h-[95vh] flex flex-col rounded-xl"
        style={{
          // background: '#1a1a2e',
          border: '1px solid rgba(255,255,255,0.08)',
          boxShadow: '0 32px 64px rgba(0,0,0,0.6)',
        }}
      >
        <div
          className="h-1 w-full rounded-full"
          style={{ background: 'linear-gradient(90deg, #16a34a, #22c55e, #4ade80)' }}
        />

        {/* Header */}
        <DialogHeader className="px-6 pt-5 pb-3 text-left">
          {/* Badge — matches category pill style from the page */}
          <div
            className="inline-flex w-fit items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-md mb-3"
            style={{
              background: 'rgba(34,197,94,0.12)',
              color: '#22c55e',
              border: '1px solid rgba(34,197,94,0.2)',
            }}
          >
            <Sparkles className="h-3 w-3" />
            One quick step first
          </div>

          <DialogTitle className="text-xl font-bold leading-snug" style={{ color: '#f1f5f9' }}>
            You need an <span style={{ color: '#22c55e' }}>Organizer Profile</span>
          </DialogTitle>

          <DialogDescription className="text-sm mt-1" style={{ color: '#64748b' }}>
            It&rsquo;s free and takes less than a minute. Here&rsquo;s how it works:
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto">
          {/* Steps */}
          <div className="px-6 pb-4 space-y-2">
            {STEPS.map((step, i) => {
              const Icon = step.icon;
              const isActive = i === activeStep;
              return (
                // <button
                //   key={i}
                //   type="button"
                //   onClick={() => setActiveStep(i)}
                //   className="w-full text-left flex items-start gap-3 p-3.5 rounded-lg transition-all duration-150"
                //   style={{
                //     background: isActive ? 'rgba(34,197,94,0.08)' : 'rgba(255,255,255,0.02)',
                //     border: `1px solid ${isActive ? 'rgba(34,197,94,0.25)' : 'rgba(255,255,255,0.05)'}`,
                //   }}
                // >
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveStep(i)}
                  className={`w-full text-left flex items-start gap-3 p-3.5 rounded-lg transition-all duration-150
    ${
      isActive
        ? 'bg-green-500/10 border border-green-500/30'
        : 'bg-background border border-white/5'
    }
  `}
                >
                  {/* Icon + badge */}
                  <div className="relative flex-shrink-0">
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center"
                      style={{
                        background: isActive ? 'rgba(34,197,94,0.15)' : 'rgba(255,255,255,0.05)',
                      }}
                    >
                      <Icon
                        className="h-4 w-4"
                        style={{ color: isActive ? '#22c55e' : '#475569' }}
                      />
                    </div>
                    <span
                      className="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold"
                      style={{
                        background: isActive ? '#22c55e' : 'rgba(255,255,255,0.08)',
                        color: isActive ? '#000' : '#475569',
                      }}
                    >
                      {i + 1}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <p
                      className="text-sm font-semibold"
                      style={{ color: isActive ? '#f1f5f9' : '#475569' }}
                    >
                      {step.title}
                    </p>
                    {isActive && (
                      <p className="mt-0.5 text-xs leading-relaxed" style={{ color: '#64748b' }}>
                        {step.description}
                      </p>
                    )}
                  </div>

                  {isActive && (
                    <ChevronRight
                      className="h-4 w-4 flex-shrink-0 mt-0.5"
                      style={{ color: '#22c55e' }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Perks — matches the card info section style */}
          <div
            className="mx-6 mb-5 rounded-lg p-4 bg-background"
            style={{
              // background: 'rgba(255,255,255,0.02)',
              border: '1px solid rgba(255,255,255,0.06)',
            }}
          >
            <p className="text-[11px]  text-primary dark:text-white font-semibold uppercase tracking-wider mb-3">
              Why create an organizer profile?
            </p>
            <div className="space-y-2">
              {PERKS.map((label, i) => (
                <div key={i} className="flex items-center gap-2">
                  <CheckCircle2
                    className="h-3.5 w-3.5 flex-shrink-0"
                    style={{ color: '#22c55e' }}
                  />
                  <span className="text-sm" style={{ color: '#94a3b8' }}>
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Actions — primary matches "Join Group" green button */}
        {/* <div className="px-6 pb-6 flex flex-col gap-2"> */}
        <div
          className="px-6 py-4 sticky -bottom-70 z-10 rounded-b-lg bg-card"
          style={{
            // background: '#1a1a2e',
            borderTop: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          <button
            type="button"
            onClick={handleContinue}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg font-semibold text-sm transition-all duration-150 active:scale-[0.98]"
            style={{
              background: '#22c55e',
              color: '#000',
            }}
            onMouseEnter={e =>
              ((e.currentTarget as HTMLButtonElement).style.background = '#16a34a')
            }
            onMouseLeave={e =>
              ((e.currentTarget as HTMLButtonElement).style.background = '#22c55e')
            }
          >
            <UserCheck className="h-4 w-4" />
            Create Organizer Profile
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default OrganizerRequiredModal;
