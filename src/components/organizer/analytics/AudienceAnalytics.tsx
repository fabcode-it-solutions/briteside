'use client';

import React from 'react';
import { Users, Clock, MapPin, UserCheck } from 'lucide-react';
import { AudienceAnalytics as AudienceData } from '@/hooks/useAnalytics';

interface AudienceAnalyticsProps {
  data: AudienceData;
}

const AudienceAnalytics: React.FC<AudienceAnalyticsProps> = ({ data }) => {
  const stats = [
    {
      name: 'Total Attendees',
      value: data.totalAttendees.toLocaleString(),
      icon: Users,
      color: 'bg-blue-500',
    },
    {
      name: 'Avg. Tickets per User',
      value: data.averageTicketsPerUser.toFixed(1),
      icon: UserCheck,
      color: 'bg-green-500',
    },
    {
      name: 'Peak Purchase Hour',
      value:
        data.purchaseTimingDistribution.length > 0
          ? `${
              data.purchaseTimingDistribution.reduce((max, curr) =>
                curr.purchases > max.purchases ? curr : max
              ).hour
            }:00`
          : 'N/A',
      icon: Clock,
      color: 'bg-purple-500',
    },
    {
      name: 'Geographic Regions',
      value: data.geographicDistribution.length.toString(),
      icon: MapPin,
      color: 'bg-orange-500',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium  text-primary dark:text-white dark:text-white mb-1">
          Audience Analytics
        </h3>
        <p className="text-sm text-primary dark:text-white/70">
          Understand your attendee demographics and behavior patterns
        </p>
      </div>

      {/* Audience Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(stat => {
          const Icon = stat.icon;
          return (
            <div key={stat.name} className="bg-card rounded-lg p-4 border border-input">
              <div className="flex items-center">
                <div className={`${stat.color} p-2 rounded-lg`}>
                  <Icon className="w-5 h-5 text-primary dark:text-white" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-primary dark:text-white">{stat.name}</p>
                  <p className="text-xl font-semibold text-primary dark:text-white/70">
                    {stat.value}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Purchase Timing Distribution */}
      <div className="bg-card rounded-lg p-6 border border-input">
        <h4 className="text-md font-medium  text-primary dark:text-white dark:text-white mb-4">
          Purchase Timing Distribution
        </h4>

        {data.purchaseTimingDistribution.length > 0 ? (
          <div className="space-y-3">
            {data.purchaseTimingDistribution.map(item => (
              <div key={item.hour} className="flex items-center justify-between py-2">
                <span className="text-sm text-primary dark:text-white">
                  {item.hour}:00 - {item.hour + 1}:00
                </span>
                <div className="flex items-center space-x-3">
                  <div className="w-32 bg-card rounded-full h-2">
                    <div
                      className="bg-card h-2 rounded-full"
                      style={{
                        width: `${(item.purchases / Math.max(...data.purchaseTimingDistribution.map(d => d.purchases))) * 100}%`,
                      }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium text-primary dark:text-white/70 w-12 text-right">
                    {item.purchases}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <Clock className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-500">No purchase timing data available</p>
          </div>
        )}
      </div>

      {/* Geographic Distribution */}
      <div className="bg-card rounded-lg p-6 border border-input">
        <h4 className="text-md font-medium  text-primary dark:text-white dark:text-white mb-4">
          Geographic Distribution
        </h4>

        {data.geographicDistribution.length > 0 ? (
          <div className="space-y-3">
            {data.geographicDistribution.map((item, index) => (
              <div key={index} className="flex items-center justify-between py-2">
                <span className="text-sm text-primary dark:text-white">{item.region}</span>
                <span className="text-sm font-medium text-primary dark:text-white/70">
                  {item.attendees} attendees
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <MapPin className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-500">No geographic data available</p>
          </div>
        )}
      </div>

      {/* Audience Insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-card rounded-lg p-6 border border-input">
          <h4 className="text-md font-medium  text-primary dark:text-white dark:text-white mb-4">
            Attendance Patterns
          </h4>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-primary dark:text-white">Single Ticket Buyers</span>
              <span className="text-sm font-medium text-primary dark:text-white/70">
                {data.averageTicketsPerUser <= 1.2 ? 'High' : 'Medium'}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-primary dark:text-white">Group Bookings</span>
              <span className="text-sm font-medium text-primary dark:text-white/70">
                {data.averageTicketsPerUser > 2 ? 'High' : 'Low'}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-primary dark:text-white">Repeat Customers</span>
              <span className="text-sm font-medium text-primary dark:text-white/70">
                Coming Soon
              </span>
            </div>
          </div>
        </div>

        <div className="bg-card rounded-lg p-6 border border-input">
          <h4 className="text-md font-medium  text-primary dark:text-white dark:text-white mb-4">
            Engagement Level
          </h4>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-primary dark:text-white">Total Attendees</span>
              <span className="text-sm font-medium text-primary dark:text-white/70">
                {data.totalAttendees}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-primary dark:text-white">Avg. Tickets/Person</span>
              <span className="text-sm font-medium text-primary dark:text-white/70">
                {data.averageTicketsPerUser.toFixed(1)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-primary dark:text-white">Engagement Score</span>
              <span className="text-sm font-medium text-primary dark:text-white/70">
                {data.totalAttendees > 50 ? 'High' : data.totalAttendees > 20 ? 'Medium' : 'Low'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AudienceAnalytics;
