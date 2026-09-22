'use client';

import React from 'react';
import type { EventWithDetails, VenueProfile } from '@/types/event';

interface VenueAdditionalInfo {
  [key: string]: string;
}

interface Props {
  venue?: EventWithDetails['venue'] | null;
  venueProfile?: VenueProfile | null;
}

const prettyKey = (key: string) => {
  const map: Record<string, string> = {
    ageRequirements: 'Age requirements',
    whatToBring: 'What to bring',
    dressCode: 'Dress code',
    foodAndDrinks: 'Food & drinks',
  };
  if (map[key]) return map[key];
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/[_-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^./, c => c.toUpperCase());
};

const EventAdditionalDetail: React.FC<Props> = ({ venueProfile }) => {
  if (!venueProfile) return null;

  const {
    additionalInformation = {},
    cancellationPolicy = null,
    accessibility = [],
    amenities = [],
  } = venueProfile;

  const hasAdditional = Object.keys(additionalInformation || {}).length > 0;

  return (
    <>
      <section className="bg-white rounded-2xl shadow-sm border border-input p-6 mt-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-2xl font-semibold text-gray-900">Venue details</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Left: Additional information (takes 2 cols on md+) */}
          <div className="space-y-4 md:col-span-2">
            <div>
              <div className="text-sm font-semibold p-2 text-gray-700 mb-1">
                Additional information
              </div>
              {hasAdditional ? (
                <div className="space-y-3">
                  {Object.entries(additionalInformation || {}).map(([k, v]) => (
                    <div key={k} className="p-3 bg-gray-50 rounded">
                      <div className="text-xs text-gray-500">{prettyKey(k)}</div>
                      <div className="font-medium text-gray-900 whitespace-pre-wrap">
                        {String(v)}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-sm text-gray-500">No additional information provided.</div>
              )}
            </div>
          </div>

          {/* Right: Amenities & Accessibility */}
          <div className="space-y-4 md:col-span-1">
            <div>
              <div className="text-sm font-semibold py-1 text-gray-700 mb-1">Amenities</div>
              {amenities && amenities.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {amenities.map((a: string) => (
                    <span key={a} className="text-xs bg-gray-100 text-gray-800 px-2 py-1 rounded">
                      {a}
                    </span>
                  ))}
                </div>
              ) : (
                <div className="text-sm text-gray-500">No amenities listed.</div>
              )}
            </div>

            <div>
              <div className="text-sm py-1 font-semibold text-gray-700 mb-1">Accessibility</div>
              {accessibility && accessibility.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {accessibility.map((f: string) => (
                    <span
                      key={f}
                      className="text-xs bg-blue-50 text-blue-800 px-2 py-1 rounded-md border border-blue-100"
                    >
                      {prettyKey(f)}
                    </span>
                  ))}
                </div>
              ) : (
                <div className="text-sm text-gray-500">No accessibility info provided.</div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Separate cancellation policy card below */}
      {cancellationPolicy ? (
        <section className="bg-white rounded-2xl shadow-sm border border-input p-6 mt-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Cancellation policy</h3>
          <div className="text-sm text-gray-800 whitespace-pre-wrap">{cancellationPolicy}</div>
        </section>
      ) : null}
    </>
  );
};

export default React.memo(EventAdditionalDetail);
