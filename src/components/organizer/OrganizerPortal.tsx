'use client';

import React, { useState } from 'react';
import { BarChart3, Calendar, RotateCcw, Shield, ShoppingBag } from 'lucide-react';
import EventsOverview from './overview/EventsOverview';
import SingleEventAnalytics from './analytics/SingleEventAnalytics';
import TeamManagement from './TeamManagement';
import OrganizerRefundManagement from './refunds/OrganizerRefundManagement';
import EventOrders from './analytics/EventOrders';
import HelpButton from '../help/HelpButton';

const OrganizerPortal: React.FC = () => {
  const [activeTab, setActiveTab] = useState<
    'overview' | 'analytics' | 'teams' | 'refunds' | 'orders'
  >('overview');
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);

  const tabs = [
    {
      id: 'overview' as const,
      label: 'Events Overview',
      icon: BarChart3,
      description: 'All event analytics and performance metrics',
    },
    {
      id: 'analytics' as const,
      label: 'Single Event Analytics',
      icon: Calendar,
      description: 'Detailed analytics for individual events',
    },
    {
      id: 'teams' as const,
      label: 'Team Management',
      icon: Shield,
      description: 'Create event teams and assign member permissions',
    },
    {
      id: 'refunds' as const,
      label: 'Refund Management',
      icon: RotateCcw,
      description: 'Review and manage refund requests',
    },
    {
      id: 'orders' as const,
      label: 'Order Management',
      icon: ShoppingBag,
      description: 'View orders across all events',
    },
  ];

  return (
    <div className="min-h-screen max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-background ">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between border-b border-border">
          <div className="py-6">
            <h1 className="text-2xl font-bold text-foreground">Organizer Portal</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Manage your events and track performance metrics
            </p>
          </div>
          <HelpButton />
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-background ">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-b border-border">
          <nav className="flex space-x-8">
            {tabs.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-primary text-primary dark:text-white'
                      : 'border-transparent text-muted-foreground hover:text-foreground hover:border-muted'
                  }`}
                >
                  <Icon className="w-5 h-5 mr-2" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'overview' && (
          <EventsOverview
            onEventSelect={eventId => {
              setSelectedEventId(eventId);
              setActiveTab('analytics');
            }}
          />
        )}

        {activeTab === 'analytics' && (
          <SingleEventAnalytics eventId={selectedEventId} onBack={() => setActiveTab('overview')} />
        )}

        {activeTab === 'teams' && (
          <TeamManagement eventId={selectedEventId} onEventSelect={setSelectedEventId} />
        )}

        {activeTab === 'refunds' && <OrganizerRefundManagement />}

        {activeTab === 'orders' && <EventOrders />}
      </div>
    </div>
  );
};

export default OrganizerPortal;
