import React from 'react';
import { EventWithDetails } from '@/types/event';

interface EventTicketsInfoProps {
  tickets: EventWithDetails['tickets'];
}

const EventTicketsInfo: React.FC<EventTicketsInfoProps> = ({ tickets }) => (
  <div className="bg-white rounded-xl shadow-sm border border-input p-6">
    <h3 className="text-lg font-semibold text-gray-900 mb-4">Tickets</h3>
    {tickets && tickets.length > 0 ? (
      <div className="space-y-3">
        {tickets.map(ticket => (
          <div key={ticket.id} className="border border-input rounded-lg p-4">
            <div className="flex justify-between items-start mb-2">
              <h4 className="font-medium text-gray-900">{ticket.name}</h4>
              <span className="text-lg font-semibold text-gray-900">
                {parseFloat(ticket.price) === 0 ? 'Free' : `$${ticket.price}`}
              </span>
            </div>
            {ticket.description && (
              <p className="text-sm text-gray-600 mb-2">{ticket.description}</p>
            )}
            <div className="text-xs text-gray-500">
              {ticket.quantityAvailable - ticket.quantitySold} of {ticket.quantityAvailable}{' '}
              available
            </div>
          </div>
        ))}
      </div>
    ) : (
      <p className="text-gray-600">No tickets available yet.</p>
    )}
  </div>
);

export default React.memo(EventTicketsInfo);
